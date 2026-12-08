import React from 'react';
import { Users, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useRestaurant, AREAS } from '../context/RestaurantContext';

// Trạng thái bàn hiển thị cho khách (không lộ thông tin khách khác)
const STATUS = {
  AVAILABLE: { label: 'Còn trống', cls: 'free' },
  RESERVED: { label: 'Đã có hẹn', cls: 'reserved' },
  OCCUPIED: { label: 'Đang phục vụ', cls: 'busy' },
  DIRTY: { label: 'Đang dọn', cls: 'cleaning' },
};

/**
 * Bàn trống theo thời gian thực: đọc trực tiếp `tables` từ RestaurantContext,
 * cùng nguồn dữ liệu với app nhân viên và dashboard quản lý.
 */
export default function FloorPlansCarousel({ area, onAreaChange, selectedTableId, onPickTable }) {
  const { tables } = useRestaurant();
  const inArea = tables.filter(t => t.area === area);
  const free = inArea.filter(t => t.status === 'AVAILABLE');

  return (
    <section className="floorplans-section" id="floor-plans">
      <div className="floorplans-container">
        <div className="floorplans-header">
          <div className="section-label">
            <span className="accent-line"></span>
            <span className="label-text">TÌNH TRẠNG BÀN TRỰC TIẾP</span>
          </div>
          <h2 className="floorplans-title">Chọn bàn bạn muốn</h2>
          <p className="floorplans-subtitle">
            Sơ đồ cập nhật theo thời gian thực từ hệ thống phục vụ. Chọn một bàn còn trống để giữ chỗ ngay trong form đặt bàn.
          </p>
        </div>

        <div className="fp-area-tabs" role="tablist">
          {AREAS.map(a => {
            const n = tables.filter(t => t.area === a && t.status === 'AVAILABLE').length;
            return (
              <button key={a} role="tab" aria-selected={a === area} className={`fp-area-tab ${a === area ? 'active' : ''}`} onClick={() => onAreaChange(a)}>
                <span>{a}</span>
                <span className="fp-area-count">{n} trống</span>
              </button>
            );
          })}
        </div>

        <div className="floorplan-card">
          <div className="floorplan-card-header">
            <div className="card-header-left">
              <span className="room-indicator">{inArea.length} bàn · {inArea.reduce((s, t) => s + t.capacity, 0)} chỗ</span>
              <h3 className="room-title">{area}</h3>
              <p className="room-specs">{free.length ? `Còn ${free.length} bàn trống lúc này` : 'Khu vực đang kín bàn — vẫn có thể gửi yêu cầu đặt trước'}</p>
            </div>
            <div className="fp-legend">
              {Object.values(STATUS).map(s => (
                <span key={s.cls} className="fp-legend-item"><i className={`fp-dot ${s.cls}`}></i>{s.label}</span>
              ))}
            </div>
          </div>

          <div className="fp-table-grid">
            {inArea.map(t => {
              const st = STATUS[t.status] || STATUS.AVAILABLE;
              const selectable = t.status === 'AVAILABLE';
              const selected = t.id === selectedTableId;
              return (
                <button
                  key={t.id}
                  className={`fp-table ${st.cls} ${selected ? 'selected' : ''}`}
                  disabled={!selectable}
                  onClick={() => onPickTable(t)}
                  title={selectable ? `Chọn ${t.name}` : st.label}
                >
                  <span className="fp-table-name">{t.name}</span>
                  <span className="fp-table-cap"><Users size={13} /> {t.capacity} người</span>
                  <span className="fp-table-status">
                    {selected ? <><CheckCircle2 size={13} /> Đã chọn</> :
                      t.status === 'RESERVED' && t.reserveTime ? <><Clock size={13} /> Có hẹn {t.reserveTime}</> : st.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="floorplan-card-footer">
            <div className="floorplan-desc">
              <p>Bàn đang phục vụ hoặc đang dọn sẽ sớm trống lại. Phòng VIP và nhóm từ 6 khách cần đặt cọc 500.000đ.</p>
            </div>
            <a href="#dat-ban" className="btn-book-this-room">
              <Sparkles size={14} />
              <span>{selectedTableId ? 'Tiếp tục đặt bàn' : 'Đặt tại khu vực này'}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
