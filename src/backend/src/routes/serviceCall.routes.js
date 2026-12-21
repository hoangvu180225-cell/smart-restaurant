const express = require('express');
const db = require('../config/db');
const { authenticateJWT, requireRoles, resolveTableToken } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

// POST /api/v1/service-calls (Guest triggers smart service bell)
router.post('/', resolveTableToken, async (req, res, next) => {
  try {
    const { call_type, details } = req.body;
    const validTypes = ['CANCEL_COOKING_ITEM', 'EXTRA_ICE_CONDIMENT', 'CLEAN_TABLE', 'GENERAL_HELP'];
    if (!validTypes.includes(call_type)) {
      return res.status(400).json({ error: { message: 'Invalid call_type', status: 400 } });
    }

    const { rows: sessions } = await db.query(
      `SELECT id FROM table_sessions WHERE table_id = $1 AND status = 'ACTIVE' ORDER BY opened_at DESC LIMIT 1`,
      [req.table.id]
    );
    if (sessions.length === 0) {
      return res.status(404).json({ error: { message: 'No active session for this table', status: 404 } });
    }

    const { rows } = await db.query(
      `INSERT INTO service_calls (session_id, table_id, call_type, details)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [sessions[0].id, req.table.id, call_type, details || null]
    );

    const payload = { ...rows[0], table_number: req.table.table_number };
    emitEvent('staff', 'service_call_created', payload);
    res.status(201).json({ service_call: payload });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/service-calls (Staff lists pending/acknowledged calls)
router.get(
  '/',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { status } = req.query;
      const params = [];
      let whereClause = '';
      if (status) {
        params.push(status);
        whereClause = 'WHERE sc.status = $1';
      }
      const { rows } = await db.query(
        `SELECT sc.*, t.table_number, a.name AS area_name
         FROM service_calls sc
         JOIN tables t ON t.id = sc.table_id
         JOIN areas a ON a.id = t.area_id
         ${whereClause}
         ORDER BY sc.created_at DESC`,
        params
      );
      res.json({ service_calls: rows });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/service-calls/:id (Staff acknowledges or resolves)
router.patch(
  '/:id',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { status } = req.body;
      if (!['ACKNOWLEDGED', 'RESOLVED'].includes(status)) {
        return res.status(400).json({ error: { message: 'status must be ACKNOWLEDGED or RESOLVED', status: 400 } });
      }
      const { rows } = await db.query(
        `UPDATE service_calls
         SET status = $1::service_call_status,
             resolved_by = CASE WHEN $1::service_call_status = 'RESOLVED' THEN $2 ELSE resolved_by END,
             resolved_at = CASE WHEN $1::service_call_status = 'RESOLVED' THEN NOW() ELSE resolved_at END
         WHERE id = $3
         RETURNING *`,
        [status, req.user.id, req.params.id]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: { message: 'Service call not found', status: 404 } });
      }
      res.json({ service_call: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

