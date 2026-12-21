const express = require('express');
const db = require('../config/db');
const { optionalJWT, resolveTableToken } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

// GET /api/v1/invoices/preview/:sessionId
router.get('/invoices/preview/:sessionId', async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM invoices WHERE session_id = $1', [req.params.sessionId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Invoice not found', status: 404 } });
    }
    res.json({ invoice: rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/invoices/checkout (Guest Pay-at-Table or Staff CASH/CARD fallback)
router.post('/invoices/checkout', optionalJWT, async (req, res, next) => {
  try {
    const { session_id, payment_method = 'VIETQR', mark_paid_cash = false } = req.body;
    if (!session_id) {
      return res.status(400).json({ error: { message: 'session_id is required', status: 400 } });
    }

    const isStaff = req.user && ['ADMIN', 'MANAGER', 'STAFF_CONCIERGE'].includes(req.user.role);
    if (mark_paid_cash && !isStaff) {
      return res.status(403).json({ error: { message: 'Only staff can mark cash/card payment as PAID', status: 403 } });
    }

    const newStatus = mark_paid_cash ? 'PAID' : 'AWAITING_PAYMENT';
    const { rows } = await db.query(
      `UPDATE invoices
       SET payment_method = $1,
           payment_status = $2::varchar,
           paid_at = CASE WHEN $2::varchar = 'PAID' THEN NOW() ELSE paid_at END,
           updated_at = NOW()
       WHERE session_id = $3 AND payment_status IN ('OPEN', 'AWAITING_PAYMENT')
       RETURNING *`,
      [payment_method, newStatus, session_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Invoice not found or already paid', status: 404 } });
    }

    const invoice = rows[0];
    emitEvent(`session:${session_id}`, 'invoice_updated', invoice);
    if (newStatus === 'PAID') {
      emitEvent('staff', 'table_status_changed', { session_id, status: 'DIRTY' });
      emitEvent('manager', 'table_status_changed', { session_id, status: 'DIRTY' });
    }

    res.json({
      invoice,
      vietqr_url:
        newStatus === 'AWAITING_PAYMENT'
          ? `https://img.vietqr.io/image/MB-0901000001-compact2.png?amount=${invoice.total_amount}&addInfo=${invoice.invoice_number}`
          : null,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/invoices/reopen (Unlock AWAITING_PAYMENT -> OPEN to order more)
router.post('/invoices/reopen', resolveTableToken, async (req, res, next) => {
  try {
    const { session_id } = req.body;
    const { rows } = await db.query(
      `UPDATE invoices
       SET payment_status = 'OPEN', updated_at = NOW()
       WHERE session_id = $1 AND payment_status = 'AWAITING_PAYMENT'
       RETURNING *`,
      [session_id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Invoice not found or cannot be reopened', status: 404 } });
    }
    emitEvent(`session:${session_id}`, 'invoice_updated', rows[0]);
    res.json({ invoice: rows[0] });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/payments/webhook (VietQR simulated/bank webhook)
router.post('/payments/webhook', async (req, res, next) => {
  try {
    const { invoice_number, vietqr_reference } = req.body;
    if (!invoice_number) {
      return res.status(400).json({ error: { message: 'invoice_number is required', status: 400 } });
    }

    const { rows } = await db.query(
      `UPDATE invoices
       SET payment_status = 'PAID',
           vietqr_reference = COALESCE($1, vietqr_reference),
           paid_at = NOW(),
           updated_at = NOW()
       WHERE invoice_number = $2 AND payment_status != 'PAID'
       RETURNING *`,
      [vietqr_reference || `VQR-${Date.now()}`, invoice_number]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Invoice not found or already paid', status: 404 } });
    }

    const invoice = rows[0];
    emitEvent(`session:${invoice.session_id}`, 'invoice_updated', invoice);
    emitEvent('staff', 'table_status_changed', { session_id: invoice.session_id, status: 'DIRTY' });
    emitEvent('manager', 'table_status_changed', { session_id: invoice.session_id, status: 'DIRTY' });

    res.json({ status: 'PAID', invoice });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

