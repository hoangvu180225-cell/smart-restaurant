import React from 'react';
import { DoorOpen, Sparkles } from 'lucide-react';
import { useRestaurant, AREAS } from '../context/RestaurantContext';
import FloorCanvas from './manager/FloorCanvas';
import { FLOOR_AREAS, floorOfArea, seatsOf } from '../context/floorLayout';

/**
 * Khách chọn bàn trên sơ đồ mặt bằng (cùng sơ đồ với Dashboard quản lý).
 * Mọi bàn hiển thị màu trắng, không lộ trạng thái phục vụ cho khách.
 */
export default function FloorPlansCarousel({ area, onAreaChange, selectedTableId, onPickTable }) {
  const { floor } = useRestaurant();
  const fa = FLOOR_AREAS.find(a => a.name === area) || FLOOR_AREAS[0];
  const sub = floorOfArea(floor, fa.key);

  const pick = (id) => {
    const t = sub.tables.find(x => x.id === id);
    if (t) onPickTable({ id: t.id, name: t.name, area: fa.name, capacity: seatsOf(t) });
  };

  return (
    <section className="floorplans-section" id="floor-plans">
      <div className="floorplans-container">
        <div className="floorplans-header">
          <div className="section-label">
            <span className="accent-line"></span>
            <span className="label-text">SƠ ĐỒ MẶT BẰNG</span>
          </div>
          <h2 className="floorplans-title">Chọn bàn bạn muốn</h2>
          <p className="floorplans-subtitle">
            Chọn một bàn trên sơ đồ để gửi kèm trong yêu cầu đặt bàn, nhà hàng sẽ ưu tiên xếp đúng vị trí bạn mong muốn.
          </p>
        </div>

        <div className="fp-area-tabs" role="tablist">
          {AREAS.map(a => (
            <button key={a} role="tab" aria-selected={a === area} className={`fp-area-tab ${a === area ? 'active' : ''}`} onClick={() => onAreaChange(a)}>
              <span>{a}</span>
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
                selectedId={selectedTableId} onSelect={pick} plain />
              <div className="mg-room-door"><DoorOpen size={14} /> {fa.door}</div>
            </div>
          </div>

          <div className="floorplan-card-footer">
            <div className="floorplan-desc">
              <p>Phòng VIP và nhóm từ 6 khách cần đặt cọc 500.000đ.</p>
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
