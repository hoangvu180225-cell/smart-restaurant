import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Clock, ExternalLink, Settings2, AlertTriangle, DoorOpen, Phone, CalendarClock, Sparkles } from 'lucide-react';
import FloorCanvas, { STATUS_META, AreaTabs } from './FloorCanvas';
import { seatsOf, FLOOR_AREAS, floorOfArea, withLiveStatus } from '../../context/floorLayout';
import { useRestaurant } from '../../context/RestaurantContext';

const fmt = (n) => `${Math.round(n || 0).toLocaleString('vi-VN')} đ`;
const localISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const ITEM_STATUS = { PENDING: 'Chờ bếp', COOKING: 'Đang nấu', READY: 'Sẵn sàng', SERVED: 'Đã lên' };

export default function FloorPlanView({ onOpenConfig }) {
  const navigate = useNavigate();
  const { floor: rawFloor, tables, orders, reservations, setTables } = useRestaurant();
  const floor = withLiveStatus(rawFloor, tables, orders);
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('table') || 'L-HG5');
  const selected = floor.tables.find(t => t.id === selectedId) || floor.tables[0];
  const [areaKey, setAreaKey] = useState(selected.area);
  const area = FLOOR_AREAS.find(a => a.key === areaKey) || FLOOR_AREAS[0];
  const sub = floorOfArea(floor, area.key);
  const changeArea = (key) => {
    setAreaKey(key);
    const first = floor.tables.find(t => t.area === key);
    if (first) setSelectedId(first.id);
  };

  const count = (st) => floor.tables.filter(t => t.status === st).length;
  const totalSeats = floor.tables.reduce((s, t) => s + seatsOf(t), 0);
  const usedSeats = floor.tables.filter(t => t.status === 'OCCUPIED').reduce((s, t) => s + seatsOf(t), 0);
  const reserved = floor.tables.filter(t => t.status === 'RESERVED');
  const meta = STATUS_META[selected.status];

  // Thông tin chi tiết của bàn đang chọn
  const today = localISO();
  const tableRes = reservations
    .filter(r => r.date === today && r.tableName === selected.name && (r.status === 'CONFIRMED' || r.status === 'PENDING'))
    .sort((a, b) => a.time.localeCompare(b.time));
  const booking = tableRes[0];
  const billItems = orders.filter(o => o.tableId === selected.tableId).flatMap(o => o.items);
  const subtotal = billItems.reduce((n, i) => n + i.qty * i.price, 0);
  const deposit = selected.depositPaid || 0;
  const markCleaned = () => setTables(prev => prev.map(t => t.id === selected.tableId ? { ...t, status: 'AVAILABLE' } : t));

  return (
    <main className="mg-content mg-floor">
      <section className="mg-card mg-floor-canvas-card">
        <div className="mg-card-head">
          <AreaTabs value={area.key} onChange={changeArea} floor={floor} />
          <span className="mg-live-pill">● Đồng bộ trực tiếp</span>
        </div>

        <div className="mg-area-head">
          <strong>{area.name}</strong>
          <span className="mg-muted">{sub.tables.length} bàn · {sub.tables.reduce((n, t) => n + seatsOf(t), 0)} chỗ</span>
        </div>
        <div className="mg-floor-room">
          <FloorCanvas floor={sub} cols={area.cols} rows={area.rows}
            blocks={area.blocks} selectedId={selected.id} onSelect={setSelectedId} />
          <div className="mg-room-door"><DoorOpen size={14} /> {area.door}</div>
        </div>

        <div className="mg-legend-items mg-legend-bottom">
          {Object.entries(STATUS_META).map(([k, m]) => (
            <span key={k} className={`mg-legend-item ${m.cls}`}><i /> {m.label}</span>
          ))}
        </div>
      </section>

      <aside className="mg-side">
        <section className="mg-card">
          <h3 className="mg-side-title">Tổng quan toàn nhà hàng</h3>
          <div className="mg-occupancy">
            <strong>{usedSeats}/{totalSeats}</strong>
            <span>chỗ đang dùng</span>
          </div>
          <div className="mg-occ-bar"><span style={{ width: `${(usedSeats / totalSeats) * 100}%` }} /></div>
          <div className="mg-stat-grid">
            {Object.entries(STATUS_META).map(([k, m]) => (
              <div key={k} className={`mg-stat ${m.cls}`}>
                <strong>{String(count(k)).padStart(2, '0')}</strong>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mg-card">
          <span className="mg-eyebrow">Bàn đang chọn</span>
          <div className="mg-sel-head">
            <h3>{selected.name} <small className="mg-muted">{FLOOR_AREAS.find(a => a.key === selected.area)?.name}</small></h3>
            <span className={`mg-status-pill ${meta.cls}`}>● {meta.label}</span>
          </div>
          <div className="mg-sel-meta">
            <span><Users size={14} /> {seatsOf(selected)} chỗ · {selected.unitIds.length} bàn đôi</span>
          </div>

          {/* Bàn đặt trước: ai đặt, mấy người, mấy giờ */}
          {selected.status === 'RESERVED' && (
            <div className="tb-info reserved">
              <div className="tb-info-head"><CalendarClock size={15} /> Đặt trước lúc <strong>{booking?.time || selected.reserveTime || '—'}</strong></div>
              <dl className="tb-dl">
                <dt>Khách đặt</dt><dd>{booking?.name || selected.guestName || '—'}</dd>
                <dt>Số người</dt><dd>{booking ? `${booking.guests} khách` : '—'}</dd>
                {booking?.phone && <><dt>Điện thoại</dt><dd><Phone size={12} /> {booking.phone}</dd></>}
                {booking?.code && <><dt>Mã đặt chỗ</dt><dd>{booking.code}</dd></>}
                {booking && <><dt>Đặt cọc</dt><dd>{booking.deposit ? fmt(booking.deposit) : 'Không'}</dd></>}
              </dl>
              {booking?.note && <p className="tb-note">“{booking.note}”</p>}
            </div>
          )}

          {/* Bàn đang ăn: thông tin khách */}
          {selected.status === 'OCCUPIED' && (
            <div className="tb-info guest">
              <div className="tb-info-head"><Users size={15} /> Khách đang ngồi</div>
              <dl className="tb-dl">
                <dt>Chủ bàn</dt><dd>{selected.guestName || 'Khách lẻ'}</dd>
                <dt>Điện thoại</dt><dd>{selected.phone ? <><Phone size={12} /> {selected.phone}</> : '—'}</dd>
                <dt>Số người</dt><dd>{selected.guests ? `${selected.guests} / ${seatsOf(selected)} chỗ` : '—'}</dd>
                <dt>Vào lúc</dt><dd>{selected.seatedAt ? `${selected.seatedAt} · ${selected.minutes} phút` : '—'}</dd>
                {selected.source && <><dt>Nguồn</dt><dd>{selected.source}</dd></>}
              </dl>
            </div>
          )}

          {/* Bàn đang ăn: hóa đơn hiện tại */}
          {selected.status === 'OCCUPIED' && (
            <div className="tb-info">
              <div className="tb-info-head">Hóa đơn hiện tại <span className="mg-muted">{billItems.length} món</span></div>
              {billItems.length === 0 ? <p className="mg-muted">Chưa gọi món.</p> : (
                <ul className="tb-bill">
                  {billItems.map(i => (
                    <li key={i.id}>
                      <span className="tb-bill-qty">{i.qty}×</span>
                      <span className="tb-bill-name">{i.name}<em className={`tb-st st-${i.status.toLowerCase()}`}>{ITEM_STATUS[i.status]}</em></span>
                      <span className="tb-bill-amt">{fmt(i.qty * i.price)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="tb-sum">
                <div><span>Tạm tính</span><span>{fmt(subtotal)}</span></div>
                {deposit > 0 && <div><span>Đã cọc</span><span>− {fmt(deposit)}</span></div>}
                <div className="total"><span>Còn phải trả</span><strong>{fmt(Math.max(0, subtotal - deposit))}</strong></div>
              </div>
            </div>
          )}

          {selected.status === 'AVAILABLE' && (
            <div className="tb-info">
              <div className="tb-info-head"><Sparkles size={15} /> Bàn đang trống</div>
              <p className="mg-muted">{booking ? `Có lịch đặt lúc ${booking.time} — ${booking.name} (${booking.guests} khách).` : 'Chưa có lịch đặt hôm nay.'}</p>
            </div>
          )}

          {selected.status === 'DIRTY' && (
            <div className="tb-info">
              <div className="tb-info-head">Bàn đang dọn</div>
              <button className="mg-btn-ghost" onClick={markCleaned}>Đánh dấu đã dọn xong</button>
            </div>
          )}

          {selected.status === 'OCCUPIED' && (
            <button className="mg-btn-dark" onClick={() => navigate(`/staff?table=${selected.tableId}`)}><ExternalLink size={15} /> Mở đơn bàn trên app phục vụ</button>
          )}
          <button className="mg-btn-ghost" onClick={onOpenConfig}><Settings2 size={15} /> Ghép / tách / đổi tên bàn</button>
        </section>

        {reserved.length > 0 && (
          <section className="mg-card mg-alert-card">
            <h3><AlertTriangle size={16} /> {reserved.length} bàn sắp có khách đặt</h3>
            {reserved.map(t => (
              <div key={t.id} className="mg-alert-row">
                <span>{t.name} · {seatsOf(t)} chỗ</span>
                <strong>{t.reserveTime}</strong>
              </div>
            ))}
          </section>
        )}
      </aside>
    </main>
  );
}
