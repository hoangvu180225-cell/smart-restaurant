const express = require('express');
const db = require('../config/db');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

// GET /api/v1/kds/items
router.get(
  '/items',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'CHEF', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { station, status } = req.query;
      const conditions = [`oi.item_status IN ('PENDING', 'COOKING', 'READY')`];
      const params = [];

      if (station) {
        params.push(station);
        conditions[0] = `mi.station = $${params.length}`;
      }
      if (status) {
        params.push(status);
        conditions.push(`oi.item_status = $${params.length}`);
      } else if (station) {
        conditions.push(`oi.item_status IN ('PENDING', 'COOKING', 'READY')`);
      }

      const { rows } = await db.query(
        `SELECT oi.*, mi.name AS item_name, mi.station, mi.prep_time_minutes,
                o.order_number, o.session_id, ts.table_id, t.table_number
         FROM order_items oi
         JOIN menu_items mi ON mi.id = oi.menu_item_id
         JOIN orders o ON o.id = oi.order_id
         JOIN table_sessions ts ON ts.id = o.session_id
         JOIN tables t ON t.id = ts.table_id
         WHERE ${conditions.join(' AND ')}
         ORDER BY oi.created_at ASC`,
        params
      );

      res.json({ items: rows });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/kds/items/:itemId/status (1-tap KDS: PENDING -> COOKING -> READY -> SERVED)
router.patch(
  '/items/:itemId/status',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'CHEF', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { item_status } = req.body;
      const allowed = ['COOKING', 'READY', 'SERVED'];
      if (!allowed.includes(item_status)) {
        return res.status(400).json({ error: { message: 'item_status must be COOKING, READY, or SERVED', status: 400 } });
      }

      const { rows } = await db.query(
        `UPDATE order_items oi
         SET item_status = $1, updated_at = NOW()
         FROM orders o
         WHERE oi.id = $2 AND o.id = oi.order_id AND oi.item_status != 'CANCELLED'
         RETURNING oi.*, o.session_id`,
        [item_status, req.params.itemId]
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: { message: 'Order item not found or already cancelled', status: 404 } });
      }

      const item = rows[0];
      emitEvent(`session:${item.session_id}`, 'item_status_changed', item);
      emitEvent('kds', 'item_status_changed', item);
      emitEvent('staff', 'item_status_changed', item);
      res.json({ item });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

