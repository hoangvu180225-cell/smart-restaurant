import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet, Utensils, LayoutGrid, CalendarClock, ChefHat, BellRing, Check, Trophy,
  ArrowUpRight, Clock, Users, History,
} from 'lucide-react';
import { useRestaurant, AREAS } from '../../context/RestaurantContext';

const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
const fmtM = (n) => `${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)}M`;
const minsSince = (iso) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
const RES_STATUS = {
  PENDING: { label: 'Chờ xếp bàn', cls: 'warn' },
  CONFIRMED: { label: 'Đã xếp bàn', cls: 'ok' },
  ARRIVED: { label: 'Khách đã đến', cls: 'info' },
  CANCELLED: { label: 'Đã hủy', cls: 'muted' },
};

export default function OverviewView({ onOpenScreen }) {
  const navigate = useNavigate();
  const {
    tables, setTables, orders, payments, reservations, updateReservation,
    serviceCalls, resolveServiceCall, auditLogs,
  } = useRestaurant();
  const [hoverBar, setHoverBar] = useState(null);

  // ---- Số liệu ca trực, tính trực tiếp từ dữ liệu hệ thống ----
  const openItems = orders.flatMap(o => o.items.map(i => ({ ...i, orderId: o.id, tableName: o.tableName, createdAt: i.orderedAt || o.createdAt })));
  const revenue = payments.reduce((s, p) => s + p.amount, 0);
  const servedGuests = payments.reduce((s, p) => s + (p.guests || 0), 0);
  const openValue = openItems.reduce((s, i) => s + i.qty * i.price, 0);
  const occupied = tables.filter(t => t.status === 'OCCUPIED');
  const available = tables.filter(t => t.status === 'AVAILABLE');
  const today = new Date().toISOString().split('T')[0];
  const todayRes = reservations.filter(r => r.date === today && r.status !== 'CANCELLED').sort((a, b) => a.time.localeCompare(b.time));
  const pendingRes = todayRes.filter(r => r.status === 'PENDING');

  // Doanh thu theo giờ (từ hóa đơn đã thanh toán)
  const hourly = useMemo(() => {
    if (!payments.length) return [];
    const byHour = {};
    payments.forEach(p => { const h = new Date(p.paidAt).getHours(); byHour[h] = (byHour[h] || 0) + p.amount; });
    const hours = Object.keys(byHour).map(Number);
    const from = Math.min(...hours);
    const to = Math.max(Math.max(...hours), new Date().getHours());
    return Array.from({ length: to - from + 1 }, (_, k) => ({ hour: from + k, value: byHour[from + k] || 0 }));
  }, [payments]);
  const maxHour = Math.max(1, ...hourly.map(h => h.value));
  const peak = hourly.reduce((best, h) => (h.value > (best?.value || 0) ? h : best), null);

  // Công suất & doanh thu theo khu
  const areaStats = AREAS.map(area => {
    const ts = tables.filter(t => t.area === area);
    const busy = ts.filter(t => t.status === 'OCCUPIED').length;
    const reserved = ts.filter(t => t.status === 'RESERVED').length;
    const rev = payments.filter(p => p.area === area).reduce((s, p) => s + p.amount, 0);
    return { area, total: ts.length, busy, reserved, rev };
  });
  const maxAreaRev = Math.max(1, ...areaStats.map(a => a.rev));

  // Bếp
  const kitchen = ['PENDING', 'COOKING', 'READY'].map(st => ({ st, count: openItems.filter(i => i.status === st).length }));
  const oldestWaiting = openItems.filter(i => i.status === 'PENDING').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];

  // Món bán chạy: hóa đơn đã thanh toán + món đang phục vụ
  const topDishes = useMemo(() => {
    const count = {};
    [...payments.flatMap(p => p.items), ...openItems].forEach(i => {
      const key = i.menuId || i.name;
      count[key] = count[key] || { name: i.name, qty: 0, value: 0 };
      count[key].qty += i.qty;
      count[key].value += i.qty * i.price;
    });
    return Object.values(count).sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [payments, orders]);

  const pendingCalls = serviceCalls.filter(c => c.status === 'PENDING');

  const assignTable = (res, tableId) => {
    const t = tables.find(x => x.id === tableId);
    if (!t) return;
    updateReservation(res.id, { tableName: t.name, status: 'CONFIRMED' });
    setTables(prev => prev.map(x => x.id === t.id ? { ...x, status: 'RESERVED', reserveTime: res.time, customer: res.name } : x));
  };

  return (
    <main className="mg-content mg-single ov-root">
      {/* KPI */}
      <section className="ov-kpis">
        <Kpi icon={Wallet} label="Doanh thu đã thu" value={`${fmt(revenue)} đ`} sub={`${payments.length} hóa đơn · ${servedGuests} khách`} />
        <Kpi icon={Utensils} label="Đang phục vụ" value={`${fmt(openValue)} đ`} sub={`${occupied.length} bàn · ${openItems.length} món chưa thanh toán`} />
        <Kpi icon={LayoutGrid} label="Công suất bàn" value={`${occupied.length} / ${tables.length}`} sub={`${available.length} bàn trống · ${tables.filter(t => t.status === 'RESERVED').length} đã đặt`} />
        <Kpi icon={CalendarClock} label="Đặt bàn hôm nay" value={todayRes.length} sub={pendingRes.length ? `${pendingRes.length} đơn chờ xếp bàn` : 'Đã xếp bàn hết'} warn={pendingRes.length > 0} />
      </section>

      <section className="ov-row ov-row-2">
        {/* Doanh thu theo giờ */}
        <div className="mg-card">
          <div className="mg-card-head">
            <div>
              <h2>Doanh thu theo giờ</h2>
              <span className="mg-muted">Từ {payments.length} hóa đơn đã thanh toán hôm nay{peak ? ` · cao nhất ${peak.hour}h` : ''}</span>
            </div>
            <strong className="ov-big">{fmtM(revenue)}</strong>
          </div>
          {hourly.length === 0 ? <p className="mg-muted">Chưa có hóa đơn nào hôm nay.</p> : (
            <div className="ov-bars" onMouseLeave={() => setHoverBar(null)}>
              {hourly.map(h => (
                <div key={h.hour} className="ov-bar-col" onMouseEnter={() => setHoverBar(h.hour)}>
                  <span className={`ov-bar-val ${h === peak || hoverBar === h.hour ? 'show' : ''}`}>{h.value ? fmtM(h.value) : '0'}</span>
                  <div className="ov-bar-track">
                    <div className={`ov-bar ${hoverBar === h.hour ? 'hover' : ''}`} style={{ height: `${(h.value / maxHour) * 100}%` }} />
                  </div>
                  <span className="ov-bar-lbl">{h.hour}h</span>
                  {hoverBar === h.hour && (
                    <div className="ov-tip">
                      <strong>{h.hour}:00 – {h.hour}:59</strong>
                      <span>{fmt(h.value)} đ</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Theo khu vực */}
        <div className="mg-card">
          <div className="mg-card-head">
            <h2>Theo khu vực</h2>
            <button className="mg-btn-ghost small" onClick={() => onOpenScreen('FLOOR_MAP')}>Sơ đồ bàn <ArrowUpRight size={14} /></button>
          </div>
          <div className="ov-areas">
            {areaStats.map(a => (
              <div key={a.area} className="ov-area">
                <div className="ov-area-top">
                  <strong>{a.area}</strong>
                  <span>{a.busy}/{a.total} bàn có khách{a.reserved ? ` · ${a.reserved} đặt trước` : ''}</span>
                </div>
                <div className="ov-meter"><span style={{ width: `${a.total ? (a.busy / a.total) * 100 : 0}%` }} /></div>
                <div className="ov-area-rev">
                  <div className="ov-rev-track"><span style={{ width: `${(a.rev / maxAreaRev) * 100}%` }} /></div>
                  <em>{fmt(a.rev)} đ</em>
                </div>
              </div>
            ))}
            <p className="ov-note"><i className="ov-key occ" /> Bàn có khách <i className="ov-key rev" /> Doanh thu đã thu</p>
          </div>
        </div>
      </section>

      <section className="ov-row ov-row-3">
        {/* Bếp */}
        <div className="mg-card">
          <div className="mg-card-head">
            <h2><ChefHat size={17} /> Bếp lúc này</h2>
            <button className="mg-btn-ghost small" onClick={() => navigate('/kds')}>Mở KDS <ArrowUpRight size={14} /></button>
          </div>
          <div className="ov-kitchen">
            {kitchen.map(k => (
              <div key={k.st} className={`ov-kstat k-${k.st.toLowerCase()}`}>
                <strong>{k.count}</strong>
                <span>{{ PENDING: 'Chờ nấu', COOKING: 'Đang nấu', READY: 'Chờ ra món' }[k.st]}</span>
              </div>
            ))}
          </div>
          {oldestWaiting ? (
            <div className="ov-oldest">
              <Clock size={15} />
              <span>Chờ lâu nhất: <strong>{oldestWaiting.qty}× {oldestWaiting.name}</strong> · {oldestWaiting.tableName} · {minsSince(oldestWaiting.createdAt)} phút</span>
            </div>
          ) : <p className="mg-muted">Không có món nào đang chờ nấu.</p>}
        </div>

        {/* Gọi phục vụ */}
        <div className="mg-card">
          <div className="mg-card-head">
            <h2><BellRing size={17} /> Gọi phục vụ</h2>
            <span className={`ov-pill ${pendingCalls.length ? 'warn' : 'ok'}`}>{pendingCalls.length ? `${pendingCalls.length} đang chờ` : 'Không có yêu cầu'}</span>
          </div>
          <div className="ov-list">
            {pendingCalls.length === 0 && <p className="mg-muted">Mọi yêu cầu đã được xử lý.</p>}
            {pendingCalls.map(c => (
              <div key={c.id} className="ov-list-row">
                <span className="ov-chip">{c.tableName}</span>
                <div className="ov-list-main">
                  <span>{c.type}</span>
                  <em>{c.time}</em>
                </div>
                <button className="mg-icon-btn" title="Đã xử lý" onClick={() => resolveServiceCall(c.id)}><Check size={15} /></button>
              </div>
            ))}
          </div>
        </div>

        {/* Món bán chạy */}
        <div className="mg-card">
          <div className="mg-card-head">
            <h2><Trophy size={17} /> Món bán chạy</h2>
            <button className="mg-btn-ghost small" onClick={() => onOpenScreen('MENU')}>Thực đơn <ArrowUpRight size={14} /></button>
          </div>
          <ol className="ov-top">
            {topDishes.map((d, k) => (
              <li key={d.name}>
                <span className="ov-rank">{k + 1}</span>
                <span className="ov-top-name">{d.name}</span>
                <span className="ov-top-qty">{d.qty} phần</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ov-row ov-row-4">
        {/* Đặt bàn hôm nay */}
        <div className="mg-card">
          <div className="mg-card-head">
            <div>
              <h2>Đặt bàn hôm nay</h2>
              <span className="mg-muted">Đơn khách đặt trên website hiện ở đây ngay lập tức</span>
            </div>
          </div>
          {todayRes.length === 0 ? <p className="mg-muted">Chưa có đặt bàn cho hôm nay.</p> : (
            <table className="mg-table">
              <thead>
                <tr><th>Giờ</th><th>Khách</th><th>Khu vực</th><th>Bàn</th><th>Cọc</th><th>Trạng thái</th><th></th></tr>
              </thead>
              <tbody>
                {todayRes.map(r => {
                  const st = RES_STATUS[r.status] || RES_STATUS.PENDING;
                  const freeInArea = tables.filter(t => t.area === r.area && t.status === 'AVAILABLE');
                  return (
                    <tr key={r.id}>
                      <td><strong>{r.time}</strong></td>
                      <td>
                        <div className="mg-person"><div><strong>{r.name}</strong><span><Users size={11} /> {r.guests} khách · {r.code}</span></div></div>
                      </td>
                      <td>{r.area}</td>
                      <td>
                        {r.tableName ? <strong>{r.tableName}</strong> : (
                          <select className="mg-cell-select" value="" onChange={(e) => assignTable(r, e.target.value)}>
                            <option value="">{freeInArea.length ? 'Chọn bàn…' : 'Hết bàn trống'}</option>
                            {freeInArea.map(t => <option key={t.id} value={t.id}>{t.name === r.preferredTable ? '★ ' : ''}{t.name} · {t.capacity} ghế</option>)}
                          </select>
                        )}
                        {!r.tableName && r.preferredTable && <span className="ov-pref">Khách muốn: {r.preferredTable}</span>}
                      </td>
                      <td>{r.deposit ? `${fmt(r.deposit)} đ` : '—'}</td>
                      <td><span className={`ov-pill ${st.cls}`}>{st.label}</span></td>
                      <td>
                        {r.status === 'CONFIRMED' && (
                          <button className="mg-btn-ghost small" onClick={() => updateReservation(r.id, { status: 'ARRIVED' })}>Khách đến</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Nhật ký hoạt động */}
        <div className="mg-card">
          <div className="mg-card-head">
            <h2><History size={17} /> Hoạt động gần đây</h2>
          </div>
          <ul className="ov-log">
            {auditLogs.slice(0, 7).map(l => (
              <li key={l.id}>
                <span className="ov-log-time">{l.time}</span>
                <div>
                  <p>{l.detail}</p>
                  <em>{l.actor}</em>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function Kpi({ icon: Icon, label, value, sub, warn }) {
  return (
    <div className="mg-card ov-kpi">
      <span className="ov-kpi-icon"><Icon size={18} /></span>
      <div>
        <span className="ov-kpi-label">{label}</span>
        <strong className="ov-kpi-value">{value}</strong>
        <span className={`ov-kpi-sub ${warn ? 'warn' : ''}`}>{sub}</span>
      </div>
    </div>
  );
}
