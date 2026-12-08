import React, { useState } from 'react';
import { Users, Clock, ExternalLink, Settings2, AlertTriangle, DoorOpen } from 'lucide-react';
import FloorCanvas, { STATUS_META } from './FloorCanvas';
import { seatsOf } from '../../context/floorLayout';
import { useRestaurant } from '../../context/RestaurantContext';

const fmt = (n) => `${Math.round(n || 0).toLocaleString('vi-VN')} đ`;

export default function FloorPlanView({ onOpenConfig }) {
  const { floor } = useRestaurant();
  const [selectedId, setSelectedId] = useState('L04');
  const selected = floor.tables.find(t => t.id === selectedId) || floor.tables[0];

  const count = (st) => floor.tables.filter(t => t.status === st).length;
  const totalSeats = floor.tables.reduce((s, t) => s + seatsOf(t), 0);
  const usedSeats = floor.tables.filter(t => t.status === 'OCCUPIED').reduce((s, t) => s + seatsOf(t), 0);
  const joined = floor.tables.filter(t => t.unitIds.length > 1);
  const reserved = floor.tables.filter(t => t.status === 'RESERVED');
  const meta = STATUS_META[selected.status];

  return (
    <main className="mg-content mg-floor">
      <section className="mg-card mg-floor-canvas-card">
        <div className="mg-card-head">
          <div>
            <h2>Sảnh chính — Tầng 1</h2>
            <span className="mg-muted">{floor.tables.length} bàn · {floor.units.length} bàn đôi · {totalSeats} chỗ · {joined.length} bàn ghép</span>
          </div>
          <span className="mg-live-pill">● Đồng bộ trực tiếp</span>
        </div>

        <div className="mg-floor-room">
          <div className="mg-room-bar">QUẦY BAR & BẾP MỞ</div>
          <FloorCanvas floor={floor} selectedId={selected.id} onSelect={setSelectedId} />
          <div className="mg-room-door"><DoorOpen size={14} /> CỬA CHÍNH</div>
        </div>

        <div className="mg-legend">
          <span className="mg-muted">Chỉ dùng một loại bàn đôi (2 chỗ). Bàn 4 / 8 / 10 chỗ được ghép từ các bàn đôi.</span>
          <div className="mg-legend-items">
            {Object.entries(STATUS_META).map(([k, m]) => (
              <span key={k} className={`mg-legend-item ${m.cls}`}><i /> {m.label}</span>
            ))}
          </div>
        </div>
      </section>

      <aside className="mg-side">
        <section className="mg-card">
          <h3 className="mg-side-title">Tổng quan khu vực</h3>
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
            <h3>{selected.name}</h3>
            <span className={`mg-status-pill ${meta.cls}`}>● {meta.label}</span>
          </div>
          <div className="mg-sel-meta">
            <span><Users size={14} /> {seatsOf(selected)} chỗ{selected.guests ? ` · ${selected.guests} khách` : ''}</span>
            {selected.minutes && <span><Clock size={14} /> {selected.minutes} phút</span>}
          </div>
          <div className="mg-unit-chips">
            <span className="mg-muted">{selected.unitIds.length > 1 ? 'Ghép từ:' : 'Bàn đôi:'}</span>
            {selected.unitIds.map(u => <span key={u} className="mg-unit-chip">{u}</span>)}
          </div>
          {selected.status === 'OCCUPIED' && (
            <div className="mg-bill-box">
              <span>Tạm tính</span>
              <strong>{fmt(selected.amount)}</strong>
            </div>
          )}
          {selected.status === 'RESERVED' && (
            <div className="mg-bill-box reserved">
              <span>{selected.guestName}</span>
              <strong>Đến lúc {selected.reserveTime}</strong>
            </div>
          )}
          <button className="mg-btn-dark"><ExternalLink size={15} /> Mở POS & chi tiết hóa đơn</button>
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
