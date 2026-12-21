import React, { useState } from 'react';
import { Users, Phone, X, Plus, Copy, Check } from 'lucide-react';
import { useRestaurant, AREAS } from '../../context/RestaurantContext';
import FormModal from '../common/FormModal';

const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
const localISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const RES_STATUS = {
  PENDING: { label: 'Chờ xếp bàn', cls: 'warn' },
  PENDING_ALLOCATION: { label: 'Chờ xếp bàn', cls: 'warn' },
  CONFIRMED: { label: 'Đã xếp bàn', cls: 'ok' },
  ARRIVED: { label: 'Khách đã đến', cls: 'info' },
  SEATED: { label: 'Khách đã đến', cls: 'info' },
  CANCELLED: { label: 'Đã hủy', cls: 'muted' },
};

const FILTER_STATUSES = [
  { key: 'PENDING', label: 'Chờ xếp bàn' },
  { key: 'CONFIRMED', label: 'Đã xếp bàn' },
  { key: 'ARRIVED', label: 'Khách đã đến' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const CHANNELS = [
  { key: 'PHONE', label: 'Điện thoại' },
  { key: 'SMS', label: 'Tin nhắn SMS' },
  { key: 'FACEBOOK', label: 'Facebook' },
  { key: 'ZALO', label: 'Zalo' },
  { key: 'WALK_IN', label: 'Tại quầy' },
  { key: 'WEBSITE', label: 'Website' },
];
const channelLabel = (src) => CHANNELS.find(c => c.key === src)?.label || src || 'Website';

const RANGES = [
  { key: 'today', label: 'Hôm nay' },
  { key: 'upcoming', label: 'Sắp tới' },
  { key: 'all', label: 'Tất cả' },
];

/** Tab Đặt bàn: hỗ trợ đơn từ Website và nhập tay cho Điện thoại / SMS / Mạng xã hội. */
export default function ReservationsView() {
  const { tables, setTables, reservations, addReservation, updateReservation } = useRestaurant();
  const [range, setRange] = useState('today');
  const [status, setStatus] = useState('ALL');
  const today = localISO();

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    source: 'PHONE',
    name: '',
    phone: '',
    guests: 2,
    date: today,
    time: '19:00',
    area: AREAS[0],
    note: '',
  });
  const [createdBanner, setCreatedBanner] = useState(null);
  const [copied, setCopied] = useState(false);

  const normalizeStatus = (st) => (st === 'PENDING_ALLOCATION' ? 'PENDING' : st === 'SEATED' ? 'ARRIVED' : st);

  const inRange = reservations.filter(r =>
    range === 'today' ? r.date === today : range === 'upcoming' ? r.date > today : true);
  const rows = inRange
    .filter(r => status === 'ALL' || normalizeStatus(r.status) === status)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const countBy = (st) => inRange.filter(r => normalizeStatus(r.status) === st).length;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const created = addReservation({
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      guests: Number(form.guests) || 2,
    });
    setCreatedBanner(created);
    setCopied(false);
    setForm({ source: 'PHONE', name: '', phone: '', guests: 2, date: today, time: '19:00', area: AREAS[0], note: '' });
    setShowCreate(false);
    if (form.date > today) setRange('upcoming');
    else setRange('today');
  };

  const copyConfirmation = () => {
    if (!createdBanner) return;
    const msg = `SmartRestaurant xác nhận đặt bàn:\n- Khách: ${createdBanner.name} (${createdBanner.guests} người)\n- Thời gian: ${createdBanner.time} ngày ${createdBanner.date}\n- Mã đặt bàn: ${createdBanner.code}\n- Host OTP chốt món tại bàn: ${createdBanner.hostOtp || '1234'}`;
    navigator.clipboard?.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      depositPaid: res.deposit || 0, source: `${channelLabel(res.source)} · ${res.code}`, reserveTime: undefined,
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
            {FILTER_STATUSES.map(st => (
              <button key={st.key} className={`rv-chip ghost ${status === st.key ? 'active' : ''}`} onClick={() => setStatus(st.key)}>{st.label} ({countBy(st.key)})</button>
            ))}
            <button type="button" className="mg-btn-dark small" onClick={() => setShowCreate(v => !v)}>
              {showCreate ? <X size={14} /> : <Plus size={14} />}
              {showCreate ? 'Đóng' : 'Tạo đặt bàn (ĐT / MXH)'}
            </button>
          </div>
        </div>

        {createdBanner && (
          <div className="mg-toast ok" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span>
              Đã tạo đơn <strong>{createdBanner.code}</strong> ({channelLabel(createdBanner.source)}) cho <strong>{createdBanner.name}</strong> · Host OTP: <strong>{createdBanner.hostOtp || '1234'}</strong>
            </span>
            <button type="button" className="mg-btn-ghost small" onClick={copyConfirmation}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Đã copy' : 'Copy tin nhắn gửi khách'}
            </button>
          </div>
        )}

        {showCreate && (
          <FormModal
            title="Tạo đặt bàn (Điện thoại / SMS / MXH)"
            subtitle="Nhập thông tin khách đặt qua các kênh ngoài Website và sinh Host OTP"
            onClose={() => setShowCreate(false)}
          >
            <form className="mg-fm-body" onSubmit={handleCreate}>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Kênh đặt bàn</label>
                  <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
                    {CHANNELS.filter(c => c.key !== 'WEBSITE').map(c => (
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="mg-fm-field">
                  <label>Số khách</label>
                  <input type="number" min={1} max={50} value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} required />
                </div>
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Tên khách hàng</label>
                  <input placeholder="Anh/Chị..." value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus required />
                </div>
                <div className="mg-fm-field">
                  <label>Số điện thoại</label>
                  <input placeholder="0901 234 567" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                </div>
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Ngày đến</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
                </div>
                <div className="mg-fm-field">
                  <label>Giờ đến</label>
                  <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} required />
                </div>
              </div>
              <div className="mg-fm-field">
                <label>Khu vực ưu tiên</label>
                <select value={form.area} onChange={e => setForm({ ...form, area: e.target.value })}>
                  {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div className="mg-fm-field">
                <label>Ghi chú</label>
                <input placeholder="Sinh nhật, dị ứng, yêu cầu riêng..." value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
              </div>
              <div className="mg-fm-actions">
                <button type="button" className="mg-btn-ghost small" onClick={() => setShowCreate(false)}>Hủy</button>
                <button type="submit" className="mg-btn-dark small">Lưu đặt bàn</button>
              </div>
            </form>
          </FormModal>
        )}

        {rows.length === 0 ? <p className="mg-muted rv-empty">Không có đơn đặt bàn nào.</p> : (
          <table className="mg-table">
            <thead>
              <tr><th>Thời gian</th><th>Khách</th><th>Kênh</th><th>Khu vực</th><th>Bàn</th><th>Cọc</th><th>Ghi chú</th><th>Trạng thái</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const normSt = normalizeStatus(r.status);
                const st = RES_STATUS[r.status] || RES_STATUS.PENDING;
                const free = tables.filter(t => (!r.area || t.area === r.area) && t.status === 'AVAILABLE' && t.capacity >= r.guests);
                const open = normSt === 'PENDING' || normSt === 'CONFIRMED';
                return (
                  <tr key={r.id} className={normSt === 'CANCELLED' ? 'rv-cancelled' : ''}>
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
                    <td><span className="mg-unit-chip">{channelLabel(r.source)}</span></td>
                    <td>{r.area || <span className="mg-muted">Chưa chọn khu</span>}</td>
                    <td>
                      {r.tableName ? <strong>{r.tableName}</strong> : normSt === 'PENDING' ? (
                        <select className="mg-cell-select" value="" onChange={(e) => assignTable(r, e.target.value)}>
                          <option value="">{free.length ? 'Chọn bàn…' : 'Hết bàn phù hợp'}</option>
                          {free.map(t => <option key={t.id} value={t.id}>{t.name === r.preferredTable ? '★ ' : ''}{t.name} · {t.capacity} ghế</option>)}
                        </select>
                      ) : '—'}
                      {!r.tableName && r.preferredTable && <span className="ov-pref">Khách muốn: {r.preferredTable}</span>}
                    </td>
                    <td>{r.deposit ? `${fmt(r.deposit)} đ` : '—'}</td>
                    <td className="rv-note">{r.note || <span className="mg-muted">—</span>}</td>
                    <td><span className={`rv-status ${st.cls}`}>{st.label}</span></td>
                    <td>
                      {open && (
                        <div className="mg-row-actions">
                          {r.tableName && normSt === 'CONFIRMED' && <button className="mg-btn-ghost small" onClick={() => arrive(r)}>Khách đến</button>}
                          <button className="mg-icon-btn" title="Hủy đặt bàn" onClick={() => cancel(r)}><X size={15} /></button>
                        </div>
                      )}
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
