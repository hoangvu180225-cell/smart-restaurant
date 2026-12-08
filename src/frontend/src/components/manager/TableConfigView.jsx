import React, { useEffect, useState } from 'react';
import { Plus, Scissors, Save } from 'lucide-react';
import FloorCanvas, { STATUS_META, AreaTabs } from './FloorCanvas';
import { seatsOf, FLOOR_AREAS, floorOfArea, withLiveStatus } from '../../context/floorLayout';
import { useRestaurant } from '../../context/RestaurantContext';

export default function TableConfigView() {
  const { floor: rawFloor, floorActions, tables, orders } = useRestaurant();
  const floor = withLiveStatus(rawFloor, tables, orders);
  const [selectedId, setSelectedId] = useState('L-HG5');
  const [nameDraft, setNameDraft] = useState('');
  const [message, setMessage] = useState(null);
  const selected = floor.tables.find(t => t.id === selectedId) || null;
  const [areaKey, setAreaKey] = useState('HG');
  const area = FLOOR_AREAS.find(a => a.key === areaKey) || FLOOR_AREAS[0];
  const changeArea = (key) => {
    setAreaKey(key);
    setSelectedId(floor.tables.find(t => t.area === key)?.id || null);
  };

  useEffect(() => { setNameDraft(selected ? selected.name : ''); }, [selectedId, selected?.name]);

  const notify = (res, okText) => {
    if (res?.error) setMessage({ type: 'error', text: res.error });
    else if (okText) setMessage({ type: 'ok', text: okText });
    setTimeout(() => setMessage(null), 2800);
  };

  const onJoin = (src, dst) => {
    const srcT = floor.tables.find(t => t.id === src);
    const dstT = floor.tables.find(t => t.id === dst);
    const res = floorActions.joinTables(src, dst);
    notify(res, res.error ? null : `Đã ghép ${srcT.name} vào ${dstT.name} → ${seatsOf(srcT) + seatsOf(dstT)} chỗ`);
    if (!res.error) setSelectedId(dst);
  };
  const onMove = (id, col, row) => notify(floorActions.moveTable(id, col, row));
  const onSplit = () => notify(floorActions.splitTable(selected.id), `Đã tách ${selected.name} thành các bàn đôi`);
  const onRename = (e) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    notify(floorActions.renameTable(selected.id, nameDraft.trim()), 'Đã đổi tên bàn');
  };
  const onAdd = (areaKey) => {
    const res = floorActions.addUnitTable(areaKey);
    notify(res, res.error ? null : 'Đã thêm 1 bàn đôi mới');
    if (res.newTableId) setSelectedId(res.newTableId);
  };

  return (
    <main className="mg-content mg-floor">
      <section className="mg-card mg-floor-canvas-card">
        {message && <div className={`mg-toast ${message.type}`}>{message.text}</div>}

        <div className="mg-card-head">
          <AreaTabs value={area.key} onChange={changeArea} floor={floor} />
          <button className="mg-btn-ghost small" onClick={() => onAdd(area.key)}><Plus size={14} /> Thêm bàn đôi</button>
        </div>
        <div className="mg-area-head">
          <strong>{area.name}</strong>
          <span className="mg-muted">Phòng {area.cols} × {area.rows} ô bàn đôi</span>
        </div>
        <div className="mg-floor-room editable">
          <FloorCanvas
            floor={floorOfArea(floor, area.key)}
            cols={area.cols}
            rows={area.rows}
            blocks={area.blocks}
            selectedId={selectedId}
            onSelect={setSelectedId}
            editable
            onJoin={onJoin}
            onMove={onMove}
          />
        </div>
      </section>

      <aside className="mg-side">
        <section className="mg-card">
          <span className="mg-eyebrow">Bàn đang chọn</span>
          {selected ? (
            <>
              <form className="mg-rename" onSubmit={onRename}>
                <label>Tên bàn</label>
                <div className="mg-rename-row">
                  <input value={nameDraft} onChange={e => setNameDraft(e.target.value)} />
                  <button type="submit" className="mg-btn-dark small"><Save size={14} /> Lưu</button>
                </div>
              </form>
              <div className="mg-sel-meta">
                <span>{seatsOf(selected)} chỗ · {selected.unitIds.length} bàn đôi</span>
                <span className={`mg-status-pill ${STATUS_META[selected.status].cls}`}>● {STATUS_META[selected.status].label}</span>
              </div>
              <div className="mg-unit-chips">
                {selected.unitIds.map(u => <span key={u} className="mg-unit-chip">{u}</span>)}
              </div>
              {selected.unitIds.length > 1 && (
                <button className="mg-btn-ghost mg-split-btn" onClick={onSplit}><Scissors size={15} /> Tách bàn</button>
              )}
            </>
          ) : <p className="mg-muted">Chọn một bàn trên sơ đồ.</p>}
        </section>

        <section className="mg-card">
          <h3 className="mg-side-title">Danh sách bàn · {area.short} ({floor.tables.filter(t => t.area === area.key).length})</h3>
          <div className="mg-table-list">
            {floor.tables.filter(t => t.area === area.key).map(t => (
              <button key={t.id} className={`mg-table-list-row ${t.id === selectedId ? 'active' : ''}`} onClick={() => setSelectedId(t.id)}>
                <span className={`mg-dot ${STATUS_META[t.status].cls}`} />
                <span className="mg-tl-name">{t.name}</span>
                <span className="mg-tl-seats">{seatsOf(t)} chỗ</span>
                {t.unitIds.length > 1 && <span className="mg-tl-tag">Ghép {t.unitIds.length}</span>}
              </button>
            ))}
          </div>
        </section>
      </aside>
    </main>
  );
}
