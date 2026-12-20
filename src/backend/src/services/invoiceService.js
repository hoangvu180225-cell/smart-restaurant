/**
 * Recalculate invoice totals inside an active PostgreSQL transaction
 * whenever items are submitted or cancelled.
 */
async function recalculateInvoice(client, sessionId) {
  const { rows: invRows } = await client.query(
    `SELECT i.*, a.surcharge_percent
     FROM invoices i
     JOIN table_sessions ts ON ts.id = i.session_id
     JOIN tables t ON t.id = ts.table_id
     JOIN areas a ON a.id = t.area_id
     WHERE i.session_id = $1`,
    [sessionId]
  );
  if (invRows.length === 0) return null;

  const invoice = invRows[0];

  const { rows: sumRows } = await client.query(
    `SELECT COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS subtotal
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.session_id = $1
       AND o.status != 'CANCELLED'
       AND oi.item_status != 'CANCELLED'`,
    [sessionId]
  );

  const subtotal = Number(sumRows[0].subtotal || 0);
  const surchargePercent = Number(invoice.surcharge_percent || 0);
  const surchargeAmount = Math.round((subtotal * surchargePercent) / 100);
  const vatRate = Number(invoice.vat_rate ?? 0.08);
  const vatAmount = Math.round((subtotal + surchargeAmount) * vatRate);
  const depositDeducted = Number(invoice.deposit_deducted || 0);
  const totalAmount = Math.max(0, subtotal + surchargeAmount + vatAmount - depositDeducted);

  const { rows: updated } = await client.query(
    `UPDATE invoices
     SET subtotal = $1,
         surcharge_amount = $2,
         vat_amount = $3,
         total_amount = $4,
         updated_at = NOW()
     WHERE id = $5
     RETURNING *`,
    [subtotal, surchargeAmount, vatAmount, totalAmount, invoice.id]
  );

  return updated[0];
}

module.exports = {
  recalculateInvoice,
};

