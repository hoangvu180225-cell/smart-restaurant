import React, { useState } from 'react';
import { Users, Phone, X } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
const localISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const RES_STATUS = {
  PENDING: { label: 'Chờ xếp bàn', cls: 'warn' },
  CONFIRMED: { label: 'Đã xếp bàn', cls: 'ok' },
  ARRIVED: { label: 'Khách đã đến', cls: 'info' },
  CANCELLED: { label: 'Đã hủy', cls: 'muted' },
};
const RANGES = [
  { key: 'today', label: 'Hôm nay' },
  { key: 'upcoming', label: 'Sắp tới' },
  { key: 'all', label: 'Tất cả' },
];

/** Tab Đặt bàn: đơn khách đặt trên website hiện ở đây ngay lập tức để quản lý xếp bàn. */
export default function ReservationsView() {
  const { tables, setTables, reservations, updateReservation } = useRestaurant();
  const [range, setRange] = useState('today');
  const [status, setStatus] = useState('ALL');
  const today = localISO();

  const inRange = reservations.filter(r =>
    range === 'today' ? r.date === today : range === 'upcoming' ? r.date > today : true);
  const rows = inRange
    .filter(r => status === 'ALL' || r.status === status)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const countBy = (st) => inRange.filter(r => r.status === st).length;

  const assignTable = (res, tableId) => {
    const t = tables.find(x => x.id === tableId);
    if (!t) return;
    updateReservation(res.id, { tableName: t.name, area: res.area || t.area, status: 'CONFIRMED' });
    if (res.date === today) {
      setTables(prev => prev.map(x => x.id === t.id ? { ...x, status: 'RESERVED', reserveTime: res.time, customer: res.name } : x));
    }
  };

  // Khách đến: bàn chuyển sang Đang ăn, mang theo thông tin khách của đơn đặt
  const arrive = (res) => {
    updateReservation(res.id, { status: 'ARRIVED' });
    setTables(prev => prev.map(x => x.name === res.tableName ? {
      ...x, status: 'OCCUPIED', guests: res.guests, customer: res.name, phone: res.phone,
      depositPaid: res.deposit || 0, source: `Đặt trước · ${res.code}`, reserveTime: undefined,
    } : x));
  };

  const cancel = (res) => {
    updateReservation(res.id, { status: 'CANCELLED' });
    if (res.tableName && res.date === today) {
      setTables(prev => prev.map(x => x.name === res.tableName && x.status === 'RESERVED' ? { ...x, status: 'AVAILABLE', reserveTime: undefined, customer: undefined } : x));
    }
  };

  return (
    <main className="mg-content mg-single">
      <div className="mg-card">
        <div className="mg-card-head">
          <div className="rv-filters">
            {RANGES.map(r => (
              <button key={r.key} className={`rv-chip ${range === r.key ? 'active' : ''}`} onClick={() => setRange(r.key)}>{r.label}</button>
            ))}
          </div>
          <div className="rv-filters">
            <button className={`rv-chip ghost ${status === 'ALL' ? 'active' : ''}`} onClick={() => setStatus('ALL')}>Tất cả ({inRange.length})</button>
            {Object.entries(RES_STATUS).map(([k, v]) => (
              <button key={k} className={`rv-chip ghost ${status === k ? 'active' : ''}`} onClick={() => setStatus(k)}>{v.label} ({countBy(k)})</button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? <p className="mg-muted rv-empty">Không có đơn đặt bàn nào.</p> : (
          <table className="mg-table">
            <thead>
              <tr><th>Thời gian</th><th>Khách</th><th>Khu vực</th><th>Bàn</th><th>Cọc</th><th>Ghi chú</th><th>Trạng thái</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const st = RES_STATUS[r.status] || RES_STATUS.PENDING;
                const free = tables.filter(t => (!r.area || t.area === r.area) && t.status === 'AVAILABLE' && t.capacity >= r.guests);
                const open = r.status === 'PENDING' || r.status === 'CONFIRMED';
                return (
                  <tr key={r.id} className={r.status === 'CANCELLED' ? 'rv-cancelled' : ''}>
                    <td>
                      <strong>{r.time}</strong>
                      <span className="rv-date">{r.date === today ? 'Hôm nay' : new Date(r.date).toLocaleDateString('vi-VN')}</span>
                    </td>
                    <td>
                      <div className="mg-person"><div>
                        <strong>{r.name}</strong>
                        <span><Users size={11} /> {r.guests} khách · {r.code}</span>
                        {r.phone && <span><Phone size={11} /> {r.phone}</span>}
                      </div></div>
                    </td>
                    <td>{r.area || <span className="mg-muted">Chưa chọn khu</span>}</td>
                    <td>
                      {r.tableName ? <strong>{r.tableName}</strong> : r.status === 'PENDING' ? (
                        <select className="mg-cell-select" value="" onChange={(e) => assignTable(r, e.target.value)}>
                          <option value="">{free.length ? 'Chọn bàn…' : 'Hết bàn phù hợp'}</option>
                          {free.map(t => <option key={t.id} value={t.id}>{t.name === r.preferredTable ? '★ ' : ''}{t.name} · {t.capacity} ghế</option>)}
                        </select>
                      ) : '—'}
                      {!r.tableName && r.preferredTable && <span className="ov-pref">Khách muốn: {r.preferredTable}</span>}
                    </td>
                    <td>{r.deposit ? `${fmt(r.deposit)} đ` : '—'}</td>
                    <td className="rv-note">{r.note || <span className="mg-muted">—</span>}</td>
                    <td><span className={`ov-pill ${st.cls}`}>{st.label}</span></td>
                    <td>
                      <div className="rv-actions">
                        {r.status === 'CONFIRMED' && (
                          <button className="mg-btn-ghost small" onClick={() => arrive(r)}>Khách đến</button>
                        )}
                        {open && (
                          <button className="mg-icon-btn" title="Hủy đặt bàn" onClick={() => cancel(r)}><X size={15} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
