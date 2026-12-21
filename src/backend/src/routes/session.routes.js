const express = require('express');
const db = require('../config/db');
const { resolveTableToken } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function generateInvoiceNumber(sessionId) {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `INV-${datePart}-${String(sessionId).padStart(3, '0')}`;
}

// GET /api/v1/sessions/current (requires X-Table-Token)
router.get('/current', resolveTableToken, async (req, res, next) => {
  try {
    const { rows: sessions } = await db.query(
      `SELECT * FROM table_sessions WHERE table_id = $1 AND status = 'ACTIVE' ORDER BY opened_at DESC LIMIT 1`,
      [req.table.id]
    );

    if (sessions.length === 0) {
      return res.json({ table: req.table, session: null, orders: [], invoice: null });
    }

    const session = sessions[0];
    const { rows: items } = await db.query(
      `SELECT oi.*, o.order_number, mi.name AS item_name, mi.station, mi.image_url
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN menu_items mi ON mi.id = oi.menu_item_id
       WHERE o.session_id = $1
       ORDER BY oi.created_at ASC`,
      [session.id]
    );

    const { rows: invoices } = await db.query('SELECT * FROM invoices WHERE session_id = $1', [session.id]);

    res.json({
      table: req.table,
      session: {
        id: session.id,
        table_id: session.table_id,
        reservation_id: session.reservation_id,
        status: session.status,
        is_walkin: session.is_walkin,
        opened_at: session.opened_at,
      },
      items,
      invoice: invoices[0] || null,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/sessions/walk-in (requires X-Table-Token)
router.post('/walk-in', resolveTableToken, async (req, res, next) => {
  try {
    const { host_phone } = req.body;
    if (!host_phone) {
      return res.status(400).json({ error: { message: 'host_phone is required', status: 400 } });
    }

    const result = await db.withTransaction(async (client) => {
      const { rows: active } = await client.query(
        `SELECT id FROM table_sessions WHERE table_id = $1 AND status = 'ACTIVE'`,
        [req.table.id]
      );
      if (active.length > 0) {
        const err = new Error('Table already has an active session');
        err.status = 409;
        throw err;
      }

      if (!['AVAILABLE', 'RESERVED', 'OCCUPIED'].includes(req.table.status)) {
        const err = new Error(`Table is currently ${req.table.status}`);
        err.status = 409;
        throw err;
      }

      const hostOtp = req.body.host_otp ? String(req.body.host_otp) : generateOtp();
      const { rows: sessionRows } = await client.query(
        `INSERT INTO table_sessions (table_id, host_phone, host_otp, status, is_walkin)
         VALUES ($1, $2, $3, 'ACTIVE', TRUE)
         RETURNING *`,
        [req.table.id, host_phone, hostOtp]
      );
      const session = sessionRows[0];

      const invNum = generateInvoiceNumber(session.id);
      const { rows: invRows } = await client.query(
        `INSERT INTO invoices (session_id, invoice_number, subtotal, surcharge_amount, vat_amount, deposit_deducted, total_amount)
         VALUES ($1, $2, 0, 0, 0, 0, 0)
         RETURNING *`,
        [session.id, invNum]
      );

      const { rows: updatedTable } = await client.query(
        `UPDATE tables SET status = 'OCCUPIED', updated_at = NOW() WHERE id = $1 RETURNING *`,
        [req.table.id]
      );

      return { session, invoice: invRows[0], table: updatedTable[0] };
    });

    emitEvent('staff', 'table_status_changed', result.table);
    emitEvent('manager', 'table_status_changed', result.table);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/sessions/check-in (Host OTP check-in for reserved guest)
router.post('/check-in', resolveTableToken, async (req, res, next) => {
  try {
    const { booking_code, host_otp } = req.body;
    if (!booking_code || !host_otp) {
      return res.status(400).json({ error: { message: 'booking_code and host_otp are required', status: 400 } });
    }

    const result = await db.withTransaction(async (client) => {
      const { rows: resRows } = await client.query(
        `SELECT * FROM reservations WHERE booking_code = $1`,
        [booking_code]
      );
      if (resRows.length === 0) {
        const err = new Error('Reservation not found');
        err.status = 404;
        throw err;
      }

      const reservation = resRows[0];
      if (reservation.host_otp !== String(host_otp)) {
        const err = new Error('Invalid Host OTP');
        err.status = 401;
        throw err;
      }

      const { rows: sessionRows } = await client.query(
        `INSERT INTO table_sessions (table_id, reservation_id, host_phone, host_otp, status, is_walkin)
         VALUES ($1, $2, $3, $4, 'ACTIVE', FALSE)
         RETURNING *`,
        [req.table.id, reservation.id, reservation.customer_phone, reservation.host_otp]
      );
      const session = sessionRows[0];

      const depositDeducted = reservation.deposit_status === 'PAID' ? Number(reservation.deposit_amount) : 0;
      const invNum = generateInvoiceNumber(session.id);
      const { rows: invRows } = await client.query(
        `INSERT INTO invoices (session_id, invoice_number, subtotal, surcharge_amount, vat_amount, deposit_deducted, total_amount)
         VALUES ($1, $2, 0, 0, 0, $3, 0)
         RETURNING *`,
        [session.id, invNum, depositDeducted]
      );

      await client.query(`UPDATE reservations SET status = 'SEATED', assigned_table_id = $1 WHERE id = $2`, [
        req.table.id,
        reservation.id,
      ]);

      const { rows: updatedTable } = await client.query(
        `UPDATE tables SET status = 'OCCUPIED', updated_at = NOW() WHERE id = $1 RETURNING *`,
        [req.table.id]
      );

      return { session, invoice: invRows[0], table: updatedTable[0] };
    });

    emitEvent('staff', 'table_status_changed', result.table);
    emitEvent('manager', 'table_status_changed', result.table);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

