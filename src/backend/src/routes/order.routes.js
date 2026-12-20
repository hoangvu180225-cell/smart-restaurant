const express = require('express');
const db = require('../config/db');
const { authenticateJWT, requireRoles, resolveTableToken } = require('../middlewares/auth');
const { recalculateInvoice } = require('../services/invoiceService');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

// POST /api/v1/orders/submit (Host OTP required in body, X-Table-Token in header)
router.post('/submit', resolveTableToken, async (req, res, next) => {
  try {
    const { host_otp, items, notes } = req.body;
    if (!host_otp || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: { message: 'host_otp and non-empty items array are required', status: 400 } });
    }

    const result = await db.withTransaction(async (client) => {
      const { rows: sessionRows } = await client.query(
        `SELECT * FROM table_sessions WHERE table_id = $1 AND status = 'ACTIVE' ORDER BY opened_at DESC LIMIT 1`,
        [req.table.id]
      );
      if (sessionRows.length === 0) {
        const err = new Error('No active session for this table');
        err.status = 404;
        throw err;
      }
      const session = sessionRows[0];

      if (session.host_otp !== String(host_otp)) {
        const err = new Error('Invalid Host OTP');
        err.status = 401;
        throw err;
      }

      const { rows: invCheck } = await client.query('SELECT payment_status FROM invoices WHERE session_id = $1', [
        session.id,
      ]);
      if (invCheck[0] && invCheck[0].payment_status !== 'OPEN') {
        const err = new Error('Invoice is locked for payment; reopen invoice before submitting more items');
        err.status = 409;
        throw err;
      }

      const { rows: countRows } = await client.query('SELECT COUNT(*)::int AS cnt FROM orders WHERE session_id = $1', [
        session.id,
      ]);
      const orderNum = `ORD-${req.table.table_number}-${String(countRows[0].cnt + 1).padStart(2, '0')}`;

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (session_id, order_number, status, notes) VALUES ($1, $2, 'OPEN', $3) RETURNING *`,
        [session.id, orderNum, notes || null]
      );
      const order = orderRows[0];

      const insertedItems = [];
      for (const item of items) {
        const { rows: menuRows } = await client.query(
          'SELECT id, name, price, is_available, station FROM menu_items WHERE id = $1',
          [item.menu_item_id]
        );
        if (menuRows.length === 0) {
          const err = new Error(`Menu item ${item.menu_item_id} not found`);
          err.status = 404;
          throw err;
        }
        if (!menuRows[0].is_available) {
          const err = new Error(`Menu item "${menuRows[0].name}" is currently out of stock`);
          err.status = 409;
          throw err;
        }

        const { rows: oiRows } = await client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, item_notes, item_status)
           VALUES ($1, $2, $3, $4, $5, 'PENDING')
           RETURNING *`,
          [order.id, menuRows[0].id, Number(item.quantity || 1), menuRows[0].price, item.item_notes || null]
        );
        insertedItems.push({ ...oiRows[0], item_name: menuRows[0].name, station: menuRows[0].station });
      }

      const invoice = await recalculateInvoice(client, session.id);
      return { sessionId: session.id, order, items: insertedItems, invoice };
    });

    emitEvent(`session:${result.sessionId}`, 'invoice_updated', result.invoice);
    emitEvent('kds', 'item_status_changed', { order: result.order, items: result.items });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/orders/items/:itemId/cancel (Guest cancels PENDING item)
router.post('/items/:itemId/cancel', resolveTableToken, async (req, res, next) => {
  try {
    const { reason, actor_id } = req.body;
    const cancelReason = reason && reason.trim() ? reason.trim() : 'Khách tự hủy món đang chờ';

    const result = await db.withTransaction(async (client) => {
      const { rows: itemRows } = await client.query(
        `SELECT oi.*, o.session_id, ts.host_phone
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         JOIN table_sessions ts ON ts.id = o.session_id
         WHERE oi.id = $1 AND ts.table_id = $2`,
        [req.params.itemId, req.table.id]
      );
      if (itemRows.length === 0) {
        const err = new Error('Order item not found for this table');
        err.status = 404;
        throw err;
      }

      const { rows: updated } = await client.query(
        `UPDATE order_items
         SET item_status = 'CANCELLED',
             cancel_reason = $1,
             cancelled_by_actor = 'GUEST',
             cancelled_by_id = $2,
             updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [cancelReason, actor_id || itemRows[0].host_phone, req.params.itemId]
      );

      const invoice = await recalculateInvoice(client, itemRows[0].session_id);
      return { sessionId: itemRows[0].session_id, item: updated[0], invoice };
    });

    emitEvent(`session:${result.sessionId}`, 'item_status_changed', result.item);
    emitEvent(`session:${result.sessionId}`, 'invoice_updated', result.invoice);
    emitEvent('kds', 'item_status_changed', result.item);
    res.json(result);
  } catch (err) {
    if (err.code === '45001' || err.code === '45004') {
      return res.status(409).json({ error: { message: err.message, status: 409 } });
    }
    next(err);
  }
});

// POST /api/v1/orders/items/:itemId/staff-cancel (Staff cancels COOKING item with mandatory reason)
router.post(
  '/items/:itemId/staff-cancel',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'STAFF_CONCIERGE'),
  async (req, res, next) => {
    try {
      const { reason } = req.body;
      if (!reason || !reason.trim()) {
        return res.status(400).json({ error: { message: 'Cancellation reason is required', status: 400 } });
      }

      const result = await db.withTransaction(async (client) => {
        const { rows: itemRows } = await client.query(
          `SELECT oi.*, o.session_id
           FROM order_items oi
           JOIN orders o ON o.id = oi.order_id
           WHERE oi.id = $1`,
          [req.params.itemId]
        );
        if (itemRows.length === 0) {
          const err = new Error('Order item not found');
          err.status = 404;
          throw err;
        }

        const { rows: updated } = await client.query(
          `UPDATE order_items
           SET item_status = 'CANCELLED',
               cancel_reason = $1,
               cancelled_by_actor = 'STAFF',
               cancelled_by_id = $2,
               updated_at = NOW()
           WHERE id = $3
           RETURNING *`,
          [reason.trim(), String(req.user.id), req.params.itemId]
        );

        const invoice = await recalculateInvoice(client, itemRows[0].session_id);
        return { sessionId: itemRows[0].session_id, item: updated[0], invoice };
      });

      emitEvent(`session:${result.sessionId}`, 'item_status_changed', result.item);
      emitEvent(`session:${result.sessionId}`, 'invoice_updated', result.invoice);
      emitEvent('kds', 'item_status_changed', result.item);
      res.json(result);
    } catch (err) {
      if (err.code === '45004') {
        return res.status(409).json({ error: { message: err.message, status: 409 } });
      }
      next(err);
    }
  }
);

module.exports = router;

