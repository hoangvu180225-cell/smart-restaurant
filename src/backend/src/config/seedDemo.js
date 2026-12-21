const db = require('./db');
const { recalculateInvoice } = require('../services/invoiceService');

/**
 * Tự động nạp dữ liệu demo phong phú theo thời gian tương đối (CURRENT_DATE, NOW()).
 * Đảm bảo mỗi ngày mở app lên đều có đặt bàn hôm nay, bàn đang ăn, KDS, chuông và hóa đơn.
 */
async function ensureDemoData({ force = false } = {}) {
  try {
    const { rows: todayResv } = await db.query(
      `SELECT COUNT(*)::int AS cnt FROM reservations WHERE reservation_time::date = CURRENT_DATE`
    );
    const { rows: activeSess } = await db.query(
      `SELECT COUNT(*)::int AS cnt FROM table_sessions WHERE status = 'ACTIVE'`
    );

    if (!force && todayResv[0].cnt > 0 && activeSess[0].cnt > 0) {
      return { seeded: false, reason: 'Today demo data already exists' };
    }

    await db.withTransaction(async (client) => {
      // 1. Lấy ID các bàn và món ăn nền
      const { rows: tbls } = await client.query(`SELECT id, table_number FROM tables ORDER BY id ASC`);
      const tableByNum = Object.fromEntries(tbls.map((t) => [t.table_number, t.id]));

      const { rows: menus } = await client.query(`SELECT id, price FROM menu_items ORDER BY id ASC`);
      if (menus.length < 4 || !tableByNum['HG-05']) return;

      // 2. Đặt bàn hôm nay & sắp tới (đa kênh: WEBSITE, PHONE, FACEBOOK, ZALO, SMS)
      const demoReservations = [
        {
          code: `BK-TD01`,
          name: 'Nguyễn Minh Anh',
          phone: '0903111222',
          guests: 4,
          offset: `CURRENT_DATE + INTERVAL '18 hours 30 minutes'`,
          areaId: 1,
          tableId: null,
          otp: '2468',
          status: 'PENDING_ALLOCATION',
          source: 'FACEBOOK',
          note: 'Đặt qua Fanpage, xin bàn gần cửa sổ',
        },
        {
          code: `BK-TD02`,
          name: 'Trần Quốc Bảo',
          phone: '0912333444',
          guests: 6,
          offset: `CURRENT_DATE + INTERVAL '19 hours 00 minutes'`,
          areaId: 2,
          tableId: null,
          otp: '3579',
          status: 'PENDING_ALLOCATION',
          source: 'PHONE',
          note: 'Khách gọi điện thoại, có trẻ em',
        },
        {
          code: `BK-TD03`,
          name: 'Lê Thảo Vy',
          phone: '0988555666',
          guests: 4,
          offset: `CURRENT_DATE + INTERVAL '19 hours 30 minutes'`,
          areaId: 1,
          tableId: tableByNum['HG-06'] || null,
          otp: '1122',
          status: 'CONFIRMED',
          source: 'ZALO',
          note: 'Kỷ niệm ngày cưới',
        },
        {
          code: `BK-TD04`,
          name: 'Công ty An Phát',
          phone: '0909777888',
          guests: 8,
          offset: `CURRENT_DATE + INTERVAL '20 hours 00 minutes'`,
          areaId: 3,
          tableId: tableByNum['VIP-02'] || null,
          otp: '6688',
          status: 'CONFIRMED',
          source: 'WEBSITE',
          note: 'Tiếp khách VIP, chuẩn bị vang đỏ',
        },
        {
          code: `BK-TM01`,
          name: 'Phạm Hoàng Nam',
          phone: '0933444555',
          guests: 2,
          offset: `CURRENT_DATE + INTERVAL '1 day 19 hours'`,
          areaId: 1,
          tableId: null,
          otp: '7799',
          status: 'PENDING_ALLOCATION',
          source: 'SMS',
          note: 'Đặt bàn tối mai',
        },
        {
          code: `BK-TM02`,
          name: 'Đỗ Khánh Linh',
          phone: '0977666555',
          guests: 4,
          offset: `CURRENT_DATE + INTERVAL '2 days 18 hours 30 minutes'`,
          areaId: 2,
          tableId: null,
          otp: '4455',
          status: 'PENDING_ALLOCATION',
          source: 'WEBSITE',
          note: '',
        },
      ];

      for (const r of demoReservations) {
        await client.query(
          `INSERT INTO reservations (
             booking_code, customer_name, customer_phone, guest_count,
             reservation_time, preferred_area_id, assigned_table_id,
             host_otp, status, deposit_amount, deposit_status, source, note
           ) VALUES ($1, $2, $3, $4, ${r.offset}, $5, $6, $7, $8, 0, 'NONE', $9, $10)
           ON CONFLICT (booking_code) DO NOTHING`,
          [r.code, r.name, r.phone, r.guests, r.areaId, r.tableId, r.otp, r.status, r.source, r.note]
        );
      }

      // 3. Nếu chưa có phiên đang ăn ACTIVE, mở 2 phiên mẫu (HG-05 và VIP-01)
      if (activeSess[0].cnt === 0) {
        const activeSpecs = [
          {
            tableId: tableByNum['HG-05'],
            phone: '0912888321',
            otp: '8921',
            minutesAgo: 25,
            orderNum: `ORD-DEMO-HG05-${Date.now().toString().slice(-4)}`,
            invNum: `INV-DEMO-HG05-${Date.now().toString().slice(-4)}`,
            items: [
              { menuIdx: 0, qty: 2, status: 'READY', note: '' },
              { menuIdx: 3, qty: 1, status: 'COOKING', note: 'Ít cay' },
              { menuIdx: 7, qty: 1, status: 'PENDING', note: 'Ướp lạnh' },
            ],
          },
          {
            tableId: tableByNum['VIP-01'] || tableByNum['HG-04'],
            phone: '0987456120',
            otp: '4512',
            minutesAgo: 12,
            orderNum: `ORD-DEMO-VIP1-${Date.now().toString().slice(-4)}`,
            invNum: `INV-DEMO-VIP1-${Date.now().toString().slice(-4)}`,
            items: [
              { menuIdx: 1, qty: 2, status: 'COOKING', note: 'Chín vừa' },
              { menuIdx: 4, qty: 2, status: 'PENDING', note: '' },
            ],
          },
        ];

        for (const s of activeSpecs) {
          if (!s.tableId) continue;
          await client.query(`UPDATE tables SET status = 'OCCUPIED', updated_at = NOW() WHERE id = $1`, [s.tableId]);

          const { rows: sessRows } = await client.query(
            `INSERT INTO table_sessions (table_id, host_phone, host_otp, status, is_walkin, opened_at)
             VALUES ($1, $2, $3, 'ACTIVE', TRUE, NOW() - ($4 || ' minutes')::interval)
             RETURNING id`,
            [s.tableId, s.phone, s.otp, s.minutesAgo]
          );
          const sessionId = sessRows[0].id;

          await client.query(
            `INSERT INTO invoices (session_id, invoice_number, subtotal, surcharge_amount, vat_amount, deposit_deducted, total_amount)
             VALUES ($1, $2, 0, 0, 0, 0, 0)
             ON CONFLICT (invoice_number) DO NOTHING`,
            [sessionId, s.invNum]
          );

          const { rows: ordRows } = await client.query(
            `INSERT INTO orders (session_id, order_number, status, created_at)
             VALUES ($1, $2, 'OPEN', NOW() - ($3 || ' minutes')::interval)
             ON CONFLICT (order_number) DO NOTHING
             RETURNING id`,
            [sessionId, s.orderNum, Math.max(1, s.minutesAgo - 3)]
          );

          if (ordRows.length > 0) {
            const orderId = ordRows[0].id;
            for (const it of s.items) {
              const m = menus[it.menuIdx] || menus[0];
              await client.query(
                `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, item_notes, item_status)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [orderId, m.id, it.qty, m.price, it.note || null, it.status]
              );
            }
            await recalculateInvoice(client, sessionId);
          }
        }

        // Chuông gọi phục vụ mẫu
        await client.query(
          `INSERT INTO service_calls (session_id, table_id, call_type, details, status)
           SELECT id, table_id, 'EXTRA_ICE_CONDIMENT', 'Thêm đá & Khăn lạnh', 'PENDING'
           FROM table_sessions WHERE status = 'ACTIVE' LIMIT 1`
        );
      }

      // 4. Thêm 2 hóa đơn đã thanh toán trong ngày hôm nay để Dashboard KPI có doanh thu
      const { rows: paidToday } = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM invoices WHERE payment_status = 'PAID' AND paid_at::date = CURRENT_DATE`
      );
      if (paidToday[0].cnt === 0 && tableByNum['HG-01']) {
        const paidSpecs = [
          { tableId: tableByNum['HG-01'], hoursAgo: 3, subtotal: 1740000, tag: 'A' },
          { tableId: tableByNum['SV-01'] || tableByNum['HG-02'], hoursAgo: 2, subtotal: 2450000, tag: 'B' },
        ];
        for (const p of paidSpecs) {
          if (!p.tableId) continue;
          const { rows: sRows } = await client.query(
            `INSERT INTO table_sessions (table_id, host_phone, host_otp, status, is_walkin, opened_at, closed_at)
             VALUES ($1, '0900111222', '1234', 'COMPLETED', TRUE, NOW() - ($2 || ' hours')::interval, NOW() - (($2 - 1) || ' hours')::interval)
             RETURNING id`,
            [p.tableId, p.hoursAgo]
          );
          const vat = Math.round(p.subtotal * 0.08);
          await client.query(
            `INSERT INTO invoices (
               session_id, invoice_number, subtotal, surcharge_amount, vat_amount,
               deposit_deducted, total_amount, payment_method, payment_status, paid_at
             ) VALUES ($1, $2, $3, 0, $4, 0, $5, 'VIETQR', 'PAID', NOW() - (($6 - 1) || ' hours')::interval)
             ON CONFLICT (invoice_number) DO NOTHING`,
            [
              sRows[0].id,
              `INV-PAID-${p.tag}-${Date.now().toString().slice(-4)}`,
              p.subtotal,
              vat,
              p.subtotal + vat,
              p.hoursAgo,
            ]
          );
        }
      }
    });

    console.log('[SmartRestaurant Seed] Demo data populated for CURRENT_DATE.');
    return { seeded: true };
  } catch (err) {
    console.error('[SmartRestaurant Seed Error]:', err.message);
    return { seeded: false, error: err.message };
  }
}

if (require.main === module) {
  ensureDemoData({ force: true })
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { ensureDemoData };

