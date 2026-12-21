import React, { useRef, useState, useLayoutEffect } from 'react';
import { areasOf, seatsOf, bboxOf, unitMap } from '../../context/floorLayout';

export const CELL = 72;
const GAP = 12;
const UNIT = CELL - GAP;

export const STATUS_META = {
  AVAILABLE: { label: 'Trống', cls: 'fs-available' },
  OCCUPIED: { label: 'Đang ăn', cls: 'fs-occupied' },
  RESERVED: { label: 'Đã đặt', cls: 'fs-reserved' },
  DIRTY: { label: 'Đang dọn', cls: 'fs-dirty' },
};

/** Thanh chọn khu vực (sàn) */
export function AreaTabs({ value, onChange, floor }) {
  const list = areasOf(floor);
  return (
    <div className="mg-area-tabs" role="tablist">
      {list.map(a => {
        const ts = floor.tables.filter(t => t.area === a.key);
        const free = ts.filter(t => t.status === 'AVAILABLE').length;
        return (
          <button key={a.key} role="tab" aria-selected={value === a.key} className={`mg-area-tab ${value === a.key ? 'active' : ''}`} onClick={() => onChange(a.key)}>
            <span>{a.short}</span>
            <em>{free}/{ts.length} trống</em>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Vẽ sơ đồ bàn đôi trên lưới. Bàn ghép = các bàn đôi liền kề cùng màu, nối bằng đường đứt.
 * editable: cho phép kéo thả (thả lên bàn khác = ghép, thả vào ô trống = di chuyển).
 */
/**
 * plain: vẽ mọi bàn màu trắng, không lộ trạng thái (dùng cho khách chọn bàn ở trang chủ).
 */
export default function FloorCanvas({ floor, cols = 10, rows = 3, blocks = [], selectedId, onSelect, editable = false, onMove, onJoin, onResizeRoom, plain = false }) {
  const canvasRef = useRef(null);
  const fitRef = useRef(null);
  const dragRef = useRef(null);
  const W = cols * CELL;
  const H = rows * CELL;
  // Co sơ đồ cho vừa khung chứa (không phóng to quá 100%)
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / W));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W]);
  const umap = unitMap(floor);
  const ownerOf = Object.fromEntries(floor.tables.flatMap(t => t.unitIds.map(u => [u, t.id])));
  const cellOwner = Object.fromEntries(floor.units.map(u => [`${u.col},${u.row}`, ownerOf[u.id]]));

  const handleDragStart = (e, table, unit) => {
    const box = bboxOf(table, floor);
    dragRef.current = { tableId: table.id, offCol: unit.col - box.minCol, offRow: unit.row - box.minRow };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', table.id);
    onSelect?.(table.id);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const cell = CELL * (rect.width / W); // bù tỉ lệ co
    const col = Math.floor((e.clientX - rect.left) / cell);
    const row = Math.floor((e.clientY - rect.top) / cell);
    const target = cellOwner[`${col},${row}`];
    if (target && target !== drag.tableId) onJoin?.(drag.tableId, target);
    else if (!target) onMove?.(drag.tableId, col - drag.offCol, row - drag.offRow);
  };

  const canvasContent = (
    <div ref={fitRef} className="floor-fit" style={{ width: W, height: H * scale }}>
    <div
      ref={canvasRef}
      className={`floor-canvas ${editable ? 'is-editable' : ''}`}
      style={{ width: W, height: H, '--cell': `${CELL}px`, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      onDragOver={editable ? (e) => e.preventDefault() : undefined}
      onDrop={editable ? handleDrop : undefined}
    >
      {blocks.map(b => (
        <div key={b.label} className="floor-block" style={{ left: b.col * CELL + GAP / 2, top: b.row * CELL + GAP / 2, width: b.w * CELL - GAP, height: b.h * CELL - GAP }}>
          {b.label}
        </div>
      ))}
      {floor.tables.map(table => {
        const meta = plain ? { cls: 'fs-plain' } : (STATUS_META[table.status] || STATUS_META.AVAILABLE);
        const mine = new Set(table.unitIds.map(id => `${umap[id].col},${umap[id].row}`));
        const has = (c, r) => mine.has(`${c},${r}`);
        const box = bboxOf(table, floor);
        const isSel = selectedId === table.id;

        return (
          <React.Fragment key={table.id}>
            {table.unitIds.map(uid => {
              const u = umap[uid];
              const right = has(u.col + 1, u.row);
              const below = has(u.col, u.row + 1);
              const left = has(u.col - 1, u.row);
              const above = has(u.col, u.row - 1);
              // 2 ghế cho mỗi bàn đôi, đặt ở cạnh còn trống (ưu tiên trên/dưới)
              const sides = [!above && 'top', !below && 'bottom', !left && 'left', !right && 'right'].filter(Boolean).slice(0, 2);
              return (
                <div
                  key={uid}
                  className={`floor-unit ${meta.cls} ${isSel ? 'selected' : ''} ${left ? 'seam-left' : ''} ${above ? 'seam-top' : ''}`}
                  style={{
                    left: u.col * CELL + GAP / 2 - (left ? GAP / 2 : 0),
                    top: u.row * CELL + GAP / 2 - (above ? GAP / 2 : 0),
                    width: UNIT + (right ? GAP / 2 : 0) + (left ? GAP / 2 : 0),
                    height: UNIT + (below ? GAP / 2 : 0) + (above ? GAP / 2 : 0),
                    borderTopLeftRadius: left || above ? 0 : 10,
                    borderTopRightRadius: right || above ? 0 : 10,
                    borderBottomLeftRadius: left || below ? 0 : 10,
                    borderBottomRightRadius: right || below ? 0 : 10,
                    borderLeftWidth: left ? 0 : undefined,
                    borderTopWidth: above ? 0 : undefined,
                    borderRightWidth: right ? 0 : undefined,
                    borderBottomWidth: below ? 0 : undefined,
                  }}
                  draggable={editable}
                  onDragStart={editable ? (e) => handleDragStart(e, table, u) : undefined}
                  onClick={() => onSelect?.(table.id)}
                  title={plain ? `Chọn ${table.name}` : `${table.name} · bàn đôi ${uid}`}
                >
                  {sides.map(s => <span key={s} className={`floor-chair chair-${s}`} />)}
                  {editable && <span className="floor-unit-id">{uid}</span>}
                </div>
              );
            })}
            <div
              className={`floor-table-label ${meta.cls}`}
              style={{
                left: box.minCol * CELL,
                top: box.minRow * CELL,
                width: (box.maxCol - box.minCol + 1) * CELL,
                height: (box.maxRow - box.minRow + 1) * CELL,
              }}
            >
              <strong>{table.name}</strong>
              {box.maxCol === box.minCol && table.unitIds.length > 1
                ? <><span>{seatsOf(table)} chỗ</span><span>ghép</span></>
                : <span>{seatsOf(table)} chỗ{table.unitIds.length > 1 ? ' · ghép' : ''}</span>}
            </div>
          </React.Fragment>
        );
      })}
    </div>
    </div>
  );

  if (!editable || !onResizeRoom) return canvasContent;

  return (
    <div className="floor-resize-shell">
      <div className="floor-edge-ctrl edge-top" title="Chỉnh cạnh trên">
        <button type="button" onClick={() => onResizeRoom('top', -1)} aria-label="Thu nhỏ cạnh trên">−</button>
        <button type="button" onClick={() => onResizeRoom('top', 1)} aria-label="Mở rộng cạnh trên">+</button>
      </div>
      <div className="floor-edge-mid">
        <div className="floor-edge-ctrl edge-left" title="Chỉnh cạnh trái">
          <button type="button" onClick={() => onResizeRoom('left', -1)} aria-label="Thu nhỏ cạnh trái">−</button>
          <button type="button" onClick={() => onResizeRoom('left', 1)} aria-label="Mở rộng cạnh trái">+</button>
        </div>
        {canvasContent}
        <div className="floor-edge-ctrl edge-right" title="Chỉnh cạnh phải">
          <button type="button" onClick={() => onResizeRoom('right', -1)} aria-label="Thu nhỏ cạnh phải">−</button>
          <button type="button" onClick={() => onResizeRoom('right', 1)} aria-label="Mở rộng cạnh phải">+</button>
        </div>
      </div>
      <div className="floor-edge-ctrl edge-bottom" title="Chỉnh cạnh dưới">
        <button type="button" onClick={() => onResizeRoom('bottom', -1)} aria-label="Thu nhỏ cạnh dưới">−</button>
        <button type="button" onClick={() => onResizeRoom('bottom', 1)} aria-label="Mở rộng cạnh dưới">+</button>
      </div>
    </div>
  );
}
