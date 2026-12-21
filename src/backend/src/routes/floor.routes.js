const express = require('express');
const db = require('../config/db');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

// GET /api/v1/areas
router.get('/areas', async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM areas ORDER BY id ASC');
    res.json({ areas: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/tables
router.get('/tables', async (req, res, next) => {
  try {
    const { areaId, status } = req.query;
    const conditions = [];
    const params = [];

    if (areaId) {
      params.push(Number(areaId));
      conditions.push(`t.area_id = $${params.length}`);
    }
    if (status) {
      params.push(status);
      conditions.push(`t.status = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await db.query(
      `SELECT t.*, a.name AS area_name, a.code AS area_code, a.surcharge_percent,
              ts.id AS active_session_id, ts.host_phone, ts.opened_at,
              COALESCE(i.subtotal, 0) AS current_subtotal,
              COALESCE(i.total_amount, 0) AS current_total
       FROM tables t
       JOIN areas a ON a.id = t.area_id
       LEFT JOIN table_sessions ts ON ts.table_id = t.id AND ts.status = 'ACTIVE'
       LEFT JOIN invoices i ON i.session_id = ts.id
       ${whereClause}
       ORDER BY t.id ASC`,
      params
    );
    res.json({ tables: rows });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/tables/:id/status
router.patch(
  '/tables/:id/status',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { status } = req.body;
      const validStatuses = ['AVAILABLE', 'RESERVED', 'OCCUPIED', 'DIRTY'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: { message: 'Invalid table status', status: 400 } });
      }

      const { rows } = await db.query(
        'UPDATE tables SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
        [status, req.params.id]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: { message: 'Table not found', status: 404 } });
      }

      emitEvent('staff', 'table_status_changed', rows[0]);
      emitEvent('manager', 'table_status_changed', rows[0]);
      res.json({ table: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/tables/:id/clean (DIRTY -> AVAILABLE)
router.post(
  '/tables/:id/clean',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { rows: current } = await db.query('SELECT * FROM tables WHERE id = $1', [req.params.id]);
      if (current.length === 0) {
        return res.status(404).json({ error: { message: 'Table not found', status: 404 } });
      }
      if (current[0].status !== 'DIRTY') {
        return res.status(409).json({
          error: { message: `Table is ${current[0].status}, only DIRTY tables can be cleaned`, status: 409 },
        });
      }

      const { rows } = await db.query(
        `UPDATE tables SET status = 'AVAILABLE', updated_at = NOW() WHERE id = $1 RETURNING *`,
        [req.params.id]
      );

      emitEvent('staff', 'table_status_changed', rows[0]);
      emitEvent('manager', 'table_status_changed', rows[0]);
      res.json({ table: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/floor/layout (Load saved 2D floor & room layout)
router.get('/floor/layout', async (req, res, next) => {
  try {
    const { rows } = await db.query(`SELECT value FROM system_settings WHERE key = 'FLOOR_LAYOUT_JSON'`);
    if (rows.length === 0) {
      return res.json({ layout: null });
    }
    res.json({ layout: JSON.parse(rows[0].value) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/floor/layout (Save 2D floor & room layout to DB)
router.put(
  '/floor/layout',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER'),
  async (req, res, next) => {
    try {
      const { layout } = req.body;
      if (!layout || !Array.isArray(layout.areas) || !Array.isArray(layout.tables)) {
        return res.status(400).json({ error: { message: 'Invalid layout payload', status: 400 } });
      }
      await db.query(
        `INSERT INTO system_settings (key, value, description, updated_by, updated_at)
         VALUES ('FLOOR_LAYOUT_JSON', $1, 'Sơ đồ phòng & bàn 2D (Manager)', $2, NOW())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [JSON.stringify(layout), req.user.id]
      );
      emitEvent('staff', 'table_status_changed', { layoutUpdated: true });
      emitEvent('manager', 'table_status_changed', { layoutUpdated: true });
      res.json({ status: 'SAVED' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

