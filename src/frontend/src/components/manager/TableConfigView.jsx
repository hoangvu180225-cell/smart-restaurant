import React, { useEffect, useState } from 'react';
import { Plus, Scissors, Save, Sparkles, Building2, X, QrCode, ExternalLink, Download, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import FloorCanvas, { STATUS_META, AreaTabs } from './FloorCanvas';
import FormModal from '../common/FormModal';
import { seatsOf, areasOf, floorOfArea, withLiveStatus, getTableOrderUrl } from '../../context/floorLayout';
import { useRestaurant } from '../../context/RestaurantContext';

export default function TableConfigView() {
  const { floor: rawFloor, floorActions, tables, orders } = useRestaurant();
  const floor = withLiveStatus(rawFloor, tables, orders);
  const floorAreas = areasOf(floor);

  const [areaKey, setAreaKey] = useState(floorAreas[0]?.key || 'HG');
  const area = floorAreas.find(a => a.key === areaKey) || floorAreas[0];

  const [selectedId, setSelectedId] = useState('L-HG5');
  const [nameDraft, setNameDraft] = useState('');
  const [message, setMessage] = useState(null);

  // Form thêm phòng mới
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomTables, setNewRoomTables] = useState(6);
  const [newRoomSeats, setNewRoomSeats] = useState(2);

  // Sinh lại sơ đồ theo số bàn cho phòng hiện tại
  const [autoCount, setAutoCount] = useState(() => floor.tables.filter(t => t.area === area.key).length || 6);
  const [autoSeats, setAutoSeats] = useState(2);
  const [showRoomQrModal, setShowRoomQrModal] = useState(false);

  const downloadQrSvg = (svgId, tableName) => {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-${tableName.replace(/\s+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selected = floor.tables.find(t => t.id === selectedId) || null;

  const changeArea = (key) => {
    setAreaKey(key);
    setSelectedId(floor.tables.find(t => t.area === key)?.id || null);
    setAutoCount(floor.tables.filter(t => t.area === key).length || 4);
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
  const onAddTable = (targetAreaKey) => {
    const res = floorActions.addUnitTable(targetAreaKey);
    notify(res, res.error ? null : 'Đã thêm 1 bàn đôi mới');
    if (res.newTableId) setSelectedId(res.newTableId);
  };
  const onResizeRoom = (side, delta) => {
    const res = floorActions.resizeRoom(area.key, side, delta);
    notify(res);
  };
  const onCreateRoom = (e) => {
    e.preventDefault();
    const res = floorActions.addRoom({
      name: newRoomName,
      tableCount: Number(newRoomTables),
      seatsPerTable: Number(newRoomSeats),
    });
    notify(res, res.error ? null : `Đã tạo phòng "${newRoomName.trim()}" với ${newRoomTables} bàn`);
    if (!res.error && res.newAreaKey) {
      setAreaKey(res.newAreaKey);
      setSelectedId(res.newTableId);
      setAutoCount(Number(newRoomTables));
      setNewRoomName('');
      setShowAddRoom(false);
    }
  };
  const onAutoGenerate = (e) => {
    e.preventDefault();
    const res = floorActions.autoGenerateRoomLayout(area.key, Number(autoCount), Number(autoSeats));
    notify(res, res.error ? null : `Đã tự động sắp xếp ${autoCount} bàn cho ${area.name}`);
    if (!res.error && res.newTableId) setSelectedId(res.newTableId);
  };

  const roomTables = floor.tables.filter(t => t.area === area.key);

  return (
    <main className="mg-content mg-floor">
      <section className="mg-card mg-floor-canvas-card">
        {message && <div className={`mg-toast ${message.type}`}>{message.text}</div>}

        <div className="mg-card-head">
          <AreaTabs value={area.key} onChange={changeArea} floor={floor} />
          <div className="mg-head-actions">
            <button type="button" className="mg-btn-ghost small" onClick={() => setShowRoomQrModal(true)}>
              <QrCode size={14} /> QR tất cả bàn
            </button>
            <button type="button" className="mg-btn-dark small" onClick={() => setShowAddRoom(v => !v)}>
              {showAddRoom ? <X size={14} /> : <Building2 size={14} />}
              {showAddRoom ? 'Đóng' : 'Thêm phòng mới'}
            </button>
            <button type="button" className="mg-btn-ghost small" onClick={() => onAddTable(area.key)}>
              <Plus size={14} /> Thêm bàn đôi
            </button>
          </div>
        </div>

        {showAddRoom && (
          <FormModal
            title="Thêm phòng mới"
            subtitle="Hệ thống sẽ tự động tính diện tích và bố trí sơ đồ bàn có lối đi"
            onClose={() => setShowAddRoom(false)}
          >
            <form className="mg-fm-body" onSubmit={onCreateRoom}>
              <div className="mg-fm-field">
                <label>Tên phòng mới</label>
                <input
                  placeholder="VD: Phòng Sân Thượng, VIP 2..."
                  value={newRoomName}
                  onChange={e => setNewRoomName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Số lượng bàn</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={newRoomTables}
                    onChange={e => setNewRoomTables(e.target.value)}
                    required
                  />
                </div>
                <div className="mg-fm-field">
                  <label>Số chỗ / bàn</label>
                  <select value={newRoomSeats} onChange={e => setNewRoomSeats(Number(e.target.value))}>
                    <option value={2}>2 chỗ (1 bàn đôi)</option>
                    <option value={4}>4 chỗ (ghép 2)</option>
                    <option value={6}>6 chỗ (ghép 3)</option>
                    <option value={8}>8 chỗ (ghép 4)</option>
                  </select>
                </div>
              </div>
              <div className="mg-fm-actions">
                <button type="button" className="mg-btn-ghost small" onClick={() => setShowAddRoom(false)}>Hủy</button>
                <button type="submit" className="mg-btn-dark small">
                  <Sparkles size={14} /> Tạo &amp; Tự sinh sơ đồ
                </button>
              </div>
            </form>
          </FormModal>
        )}

        <div className="mg-area-head">
          <strong>{area.name}</strong>
          <span className="mg-muted">
            Phòng {area.cols} × {area.rows} ô · Bấm −/+ ở 4 cạnh để chỉnh diện tích · Kéo bàn để di chuyển hoặc ghép
          </span>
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
            onResizeRoom={onResizeRoom}
          />
        </div>
      </section>

      <aside className="mg-side">
        <section className="mg-card">
          <span className="mg-eyebrow">Tự động sinh sơ đồ phòng</span>
          <form className="mg-autogen-form" onSubmit={onAutoGenerate}>
            <div className="mg-autogen-row">
              <label>
                Số bàn
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={autoCount}
                  onChange={e => setAutoCount(e.target.value)}
                />
              </label>
              <label>
                Chỗ / bàn
                <select value={autoSeats} onChange={e => setAutoSeats(Number(e.target.value))}>
                  <option value={2}>2 chỗ</option>
                  <option value={4}>4 chỗ</option>
                  <option value={6}>6 chỗ</option>
                  <option value={8}>8 chỗ</option>
                </select>
              </label>
            </div>
            <button type="submit" className="mg-btn-ghost mg-split-btn">
              <Sparkles size={14} /> Sinh lại sơ đồ ({area.short})
            </button>
          </form>
        </section>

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

              <div className="mg-qr-box">
                <div className="mg-qr-head">
                  <strong>Mã QR gọi món · {selected.name}</strong>
                  <span className="mg-muted">{seatsOf(selected)} chỗ</span>
                </div>
                <div className="mg-qr-frame">
                  <QRCodeSVG
                    id={`qr-svg-${selected.id}`}
                    value={getTableOrderUrl(selected)}
                    size={140}
                    level="M"
                    includeMargin
                  />
                </div>
                <code className="mg-qr-url">{getTableOrderUrl(selected)}</code>
                <div className="mg-qr-actions">
                  <a
                    href={getTableOrderUrl(selected)}
                    target="_blank"
                    rel="noreferrer"
                    className="mg-btn-dark small"
                  >
                    <ExternalLink size={13} /> Mở trang Order
                  </a>
                  <button
                    type="button"
                    className="mg-btn-ghost small"
                    onClick={() => downloadQrSvg(`qr-svg-${selected.id}`, selected.name)}
                  >
                    <Download size={13} /> Tải QR
                  </button>
                </div>

                {(selected.mergedSubTables?.length > 0 || selected.unitIds.length > 1) && (
                  <div style={{ width: '100%', marginTop: 10, paddingTop: 10, borderTop: '1px dashed #e2e8f0' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 8, textAlign: 'center' }}>
                      QR các bàn đã ghép (cùng về 1 hóa đơn)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8 }}>
                      {(selected.mergedSubTables?.length > 0
                        ? selected.mergedSubTables
                        : selected.unitIds.map((uid, idx) => ({
                            id: selected.id,
                            name: `${selected.name} · ${uid}`,
                            qrToken: `${selected.qrToken || selected.id}-${uid.toLowerCase()}`,
                            idx,
                          }))
                      ).map(sub => {
                        const subUrl = getTableOrderUrl({ id: sub.id || sub.name, name: sub.name, qrToken: sub.qrToken });
                        return (
                          <div key={sub.qrToken} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                            <strong style={{ fontSize: 12 }}>{sub.name}</strong>
                            <QRCodeSVG id={`qr-sub-${sub.qrToken}`} value={subUrl} size={78} level="M" includeMargin />
                            <div className="mg-qr-actions">
                              <a href={subUrl} target="_blank" rel="noreferrer" className="mg-btn-ghost small" style={{ padding: '3px 6px', fontSize: 11 }}>
                                <ExternalLink size={11} /> Mở
                              </a>
                              <button type="button" className="mg-btn-ghost small" style={{ padding: '3px 6px', fontSize: 11 }} onClick={() => downloadQrSvg(`qr-sub-${sub.qrToken}`, sub.name)}>
                                <Download size={11} /> Tải
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : <p className="mg-muted">Chọn một bàn trên sơ đồ.</p>}
        </section>
      </aside>

      {showRoomQrModal && (
        <div className="login-overlay" onMouseDown={() => setShowRoomQrModal(false)}>
          <div className="mg-qr-modal" onMouseDown={e => e.stopPropagation()}>
            <div className="mg-qr-modal-head">
              <div>
                <h3>Mã QR Gọi Món · {area.name}</h3>
                <p className="mg-muted">{roomTables.length} bàn · Quét để mở thẳng trang Order của từng bàn</p>
              </div>
              <div className="mg-head-actions">
                <button type="button" className="mg-btn-dark small" onClick={() => window.print()}>
                  <Printer size={14} /> In tất cả QR
                </button>
                <button type="button" className="mg-btn-ghost small" onClick={() => setShowRoomQrModal(false)}>
                  <X size={14} /> Đóng
                </button>
              </div>
            </div>
            <div className="mg-qr-grid">
              {roomTables.flatMap(t => {
                const list = [{ id: t.id, name: t.name, seats: seatsOf(t), url: getTableOrderUrl(t), badge: null }];
                (t.mergedSubTables || []).forEach(sub => {
                  list.push({
                    id: `${t.id}-${sub.qrToken}`,
                    name: sub.name,
                    seats: null,
                    url: getTableOrderUrl({ id: sub.id || sub.name, name: sub.name, qrToken: sub.qrToken }),
                    badge: `Ghép vào ${t.name}`,
                  });
                });
                return list;
              }).map(item => (
                <div key={item.id} className="mg-qr-card">
                  <strong>{item.name}</strong>
                  <span className="mg-muted">{item.badge || `${item.seats} chỗ`}</span>
                  <QRCodeSVG id={`qr-grid-${item.id}`} value={item.url} size={120} level="M" includeMargin />
                  <div className="mg-qr-actions">
                    <a href={item.url} target="_blank" rel="noreferrer" className="mg-btn-ghost small">
                      <ExternalLink size={12} /> Mở
                    </a>
                    <button type="button" className="mg-btn-ghost small" onClick={() => downloadQrSvg(`qr-grid-${item.id}`, item.name)}>
                      <Download size={12} /> Tải
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
