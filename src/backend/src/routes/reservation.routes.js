const express = require('express');
const db = require('../config/db');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

function generateCode(prefix) {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

function generateOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// GET /api/v1/reservations (Manager/Staff list)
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
        whereClause = 'WHERE r.status = $1';
      }
      const { rows } = await db.query(
        `SELECT r.*, a.name AS preferred_area_name, t.table_number AS assigned_table_number
         FROM reservations r
         LEFT JOIN areas a ON a.id = r.preferred_area_id
         LEFT JOIN tables t ON t.id = r.assigned_table_id
         ${whereClause}
         ORDER BY r.reservation_time ASC`,
        params
      );
      res.json({ reservations: rows });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/reservations (Guest creates reservation; MVP = no deposit)
router.post('/', async (req, res, next) => {
  try {
    const { customer_name, customer_phone, customer_email, guest_count, reservation_time, preferred_area_id, note, source } =
      req.body;

    if (!customer_name || !customer_phone || !guest_count || !reservation_time) {
      return res.status(400).json({
        error: { message: 'customer_name, customer_phone, guest_count, reservation_time are required', status: 400 },
      });
    }

    const bookingCode = generateCode('BK');
    const hostOtp = generateOtp();

    const { rows } = await db.query(
      `INSERT INTO reservations (
         booking_code, customer_name, customer_phone, customer_email,
         guest_count, reservation_time, preferred_area_id, host_otp,
         status, deposit_amount, deposit_status, source, note
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING_ALLOCATION', 0, 'NONE', $9, $10)
       RETURNING *`,
      [
        bookingCode,
        customer_name,
        customer_phone,
        customer_email || null,
        Number(guest_count),
        reservation_time,
        preferred_area_id || null,
        hostOtp,
        source || 'WEBSITE',
        note || null,
      ]
    );

    res.status(201).json({ reservation: rows[0] });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/reservations/:bookingCode
router.get('/:bookingCode', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT r.*, a.name AS preferred_area_name, t.table_number AS assigned_table_number
       FROM reservations r
       LEFT JOIN areas a ON a.id = r.preferred_area_id
       LEFT JOIN tables t ON t.id = r.assigned_table_id
       WHERE r.booking_code = $1`,
      [req.params.bookingCode]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Reservation not found', status: 404 } });
    }
    res.json({ reservation: rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/reservations/:bookingCode/cancel
router.post('/:bookingCode/cancel', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `UPDATE reservations
       SET status = 'CANCELLED'
       WHERE booking_code = $1 AND status IN ('PENDING', 'PENDING_ALLOCATION', 'CONFIRMED')
       RETURNING *`,
      [req.params.bookingCode]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Reservation not found or cannot be cancelled', status: 404 } });
    }
    res.json({ reservation: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/reservations/:id/allocate (MVP manual table allocation by Manager/Staff)
router.patch(
  '/:id/allocate',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { table_id } = req.body;
      if (!table_id) {
        return res.status(400).json({ error: { message: 'table_id is required', status: 400 } });
      }

      const result = await db.withTransaction(async (client) => {
        const { rows: tableRows } = await client.query('SELECT * FROM tables WHERE id = $1', [table_id]);
        if (tableRows.length === 0) {
          const err = new Error('Table not found');
          err.status = 404;
          throw err;
        }

        const { rows: resRows } = await client.query(
          `UPDATE reservations
           SET assigned_table_id = $1, status = 'CONFIRMED'
           WHERE id = $2 AND status IN ('PENDING_ALLOCATION', 'CONFIRMED')
           RETURNING *`,
          [table_id, req.params.id]
        );
        if (resRows.length === 0) {
          const err = new Error('Reservation not found or invalid status');
          err.status = 404;
          throw err;
        }

        const { rows: updatedTable } = await client.query(
          `UPDATE tables SET status = 'RESERVED', updated_at = NOW() WHERE id = $1 RETURNING *`,
          [table_id]
        );

        return { reservation: resRows[0], table: updatedTable[0] };
      });

      emitEvent('staff', 'table_status_changed', result.table);
      emitEvent('manager', 'table_status_changed', result.table);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

