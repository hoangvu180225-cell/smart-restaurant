import React from 'react';
import { DoorOpen, Sparkles } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import FloorCanvas, { STATUS_META } from './manager/FloorCanvas';
import { areasOf, floorOfArea, seatsOf, withLiveStatus } from '../context/floorLayout';

/**
 * Khách xem sơ đồ mặt bằng tham khảo không gian nhà hàng.
 * Có thể cấu hình hiện trạng thái bàn hoặc ẩn (màu trắng) từ tab Cấu hình Website.
 */
export default function FloorPlansCarousel({ area, onAreaChange, selectedTableId, onPickTable }) {
  const { floor: rawFloor, tables, orders, websiteConfig } = useRestaurant();
  const showStatus = Boolean(websiteConfig?.showTableStatusToGuest);
  const floor = showStatus ? withLiveStatus(rawFloor, tables, orders) : rawFloor;
  const floorAreas = areasOf(floor);
  const fa = floorAreas.find(a => a.name === area) || floorAreas[0];
  const sub = floorOfArea(floor, fa.key);

  const pick = onPickTable
    ? (id) => {
        const t = sub.tables.find(x => x.id === id);
        if (t) onPickTable({ id: t.id, name: t.name, area: fa.name, capacity: seatsOf(t) });
      }
    : undefined;

  return (
    <section className="floorplans-section" id="floor-plans">
      <div className="floorplans-container">
        <div className="floorplans-header">
          <div className="section-label">
            <span className="accent-line"></span>
            <span className="label-text">SƠ ĐỒ MẶT BẰNG</span>
          </div>
          <h2 className="floorplans-title">Không gian &amp; Bố trí bàn</h2>
        </div>

        <div className="fp-area-tabs" role="tablist">
          {floorAreas.map(a => (
            <button key={a.key} role="tab" aria-selected={a.name === fa.name} className={`fp-area-tab ${a.name === fa.name ? 'active' : ''}`} onClick={() => onAreaChange(a.name)}>
              <span>{a.name}</span>
            </button>
          ))}
        </div>

        <div className="floorplan-card">
          <div className="floorplan-card-header">
            <div className="card-header-left">
              <span className="room-indicator">{sub.tables.length} bàn · {sub.tables.reduce((s, t) => s + seatsOf(t), 0)} chỗ</span>
              <h3 className="room-title">{fa.name}</h3>
            </div>
          </div>

          <div className="fp-floor-wrap">
            <div className="mg-floor-room fp-floor-room">
              <FloorCanvas floor={sub} cols={fa.cols} rows={fa.rows} blocks={fa.blocks}
                selectedId={selectedTableId} onSelect={pick} plain={!showStatus} />
              <div className="mg-room-door"><DoorOpen size={14} /> {fa.door}</div>
            </div>
          </div>

          {showStatus && (
            <div className="mg-legend-items mg-legend-bottom" style={{ padding: '0 24px 8px' }}>
              {Object.entries(STATUS_META).map(([k, m]) => (
                <span key={k} className={`mg-legend-item ${m.cls}`}><i /> {m.label}</span>
              ))}
            </div>
          )}

          <div className="floorplan-card-footer" style={{ justifyContent: 'flex-end' }}>
            <a href="#dat-ban" className="btn-book-this-room">
              <Sparkles size={14} />
              <span>Đặt bàn ngay</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
