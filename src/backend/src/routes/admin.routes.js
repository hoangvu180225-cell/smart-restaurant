const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');

const router = express.Router();

// GET /api/v1/admin/users
router.get('/users', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT id, branch_id, username, full_name, phone, role, is_active, created_at FROM users ORDER BY id ASC'
    );
    res.json({ users: rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/admin/users
router.post('/users', authenticateJWT, requireRoles('ADMIN'), async (req, res, next) => {
  try {
    const { branch_id, username, password, full_name, phone, role } = req.body;
    if (!username || !password || !full_name || !role) {
      return res.status(400).json({ error: { message: 'username, password, full_name, role are required', status: 400 } });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO users (branch_id, username, password_hash, full_name, phone, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, branch_id, username, full_name, phone, role, is_active, created_at`,
      [branch_id || 1, username, passwordHash, full_name, phone || null, role]
    );
    res.status(201).json({ user: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: { message: 'Username already exists', status: 409 } });
    }
    next(err);
  }
});

// PATCH /api/v1/admin/users/:id
router.patch('/users/:id', authenticateJWT, requireRoles('ADMIN'), async (req, res, next) => {
  try {
    const { full_name, phone, role, is_active, password } = req.body;
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    const { rows } = await db.query(
      `UPDATE users
       SET full_name = COALESCE($1, full_name),
           phone = COALESCE($2, phone),
           role = COALESCE($3, role),
           is_active = COALESCE($4, is_active),
           password_hash = COALESCE($5, password_hash)
       WHERE id = $6
       RETURNING id, branch_id, username, full_name, phone, role, is_active, created_at`,
      [full_name, phone, role, is_active, passwordHash, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'User not found', status: 404 } });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/audit-logs (Immutable audit trail query)
router.get('/audit-logs', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const limit = Math.min(200, Number(req.query.limit) || 50);
    const { rows } = await db.query(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    res.json({ audit_logs: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/dashboard-kpi (Live KPI metrics from DB)
router.get('/dashboard-kpi', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const [revRes, tblRes, resvRes] = await Promise.all([
      db.query(`SELECT COUNT(*)::int AS paid_invoices, COALESCE(SUM(total_amount), 0)::numeric AS revenue FROM invoices WHERE payment_status = 'PAID'`),
      db.query(`SELECT status, COUNT(*)::int AS cnt FROM tables GROUP BY status`),
      db.query(`SELECT COUNT(*)::int AS pending_reservations FROM reservations WHERE status IN ('PENDING', 'PENDING_ALLOCATION')`),
    ]);
    res.json({
      paid_invoices: revRes.rows[0].paid_invoices,
      revenue: Number(revRes.rows[0].revenue || 0),
      table_counts: tblRes.rows,
      pending_reservations: resvRes.rows[0].pending_reservations,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

