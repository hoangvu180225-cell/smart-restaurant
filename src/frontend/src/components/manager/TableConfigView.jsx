import React, { useEffect, useState } from 'react';
import { Plus, Scissors, Save, Move, Combine, Info } from 'lucide-react';
import FloorCanvas, { STATUS_META } from './FloorCanvas';
import { seatsOf } from '../../context/floorLayout';
import { useRestaurant } from '../../context/RestaurantContext';

export default function TableConfigView() {
  const { floor, floorActions } = useRestaurant();
  const [selectedId, setSelectedId] = useState('L07');
  const [nameDraft, setNameDraft] = useState('');
  const [message, setMessage] = useState(null);
  const selected = floor.tables.find(t => t.id === selectedId) || null;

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
  const onAdd = () => {
    const res = floorActions.addUnitTable();
    notify(res, res.error ? null : 'Đã thêm 1 bàn đôi mới');
    if (res.newTableId) setSelectedId(res.newTableId);
  };

  return (
    <main className="mg-content mg-floor">
      <section className="mg-card mg-floor-canvas-card">
        <div className="mg-card-head">
          <div>
            <h2>Cấu hình bàn — Sảnh chính</h2>
            <span className="mg-muted">Kéo thả để sắp xếp và ghép bàn. Mỗi ô là 1 bàn đôi (2 chỗ).</span>
          </div>
          <div className="mg-toolbar">
            <button className="mg-btn-ghost" onClick={onAdd}><Plus size={15} /> Thêm bàn đôi</button>
            <button className="mg-btn-ghost" disabled={!selected || selected.unitIds.length < 2} onClick={onSplit}><Scissors size={15} /> Tách bàn</button>
          </div>
        </div>

        <div className="mg-config-hints">
          <span><Combine size={14} /> Thả bàn lên bàn khác để <strong>ghép</strong> (tối đa 10 chỗ)</span>
          <span><Move size={14} /> Thả vào ô trống để <strong>di chuyển</strong></span>
          <span><Info size={14} /> Chọn bàn để đổi tên</span>
        </div>

        {message && <div className={`mg-toast ${message.type}`}>{message.text}</div>}

        <div className="mg-floor-room editable">
          <FloorCanvas
            floor={floor}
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
            </>
          ) : <p className="mg-muted">Chọn một bàn trên sơ đồ.</p>}
        </section>

        <section className="mg-card">
          <h3 className="mg-side-title">Danh sách bàn ({floor.tables.length})</h3>
          <div className="mg-table-list">
            {floor.tables.map(t => (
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
