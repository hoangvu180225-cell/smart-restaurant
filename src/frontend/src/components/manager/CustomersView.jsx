import React, { useState } from 'react';
import { Search, UserPlus, X, Lock, Unlock, Phone, Mail, Cake, CalendarClock, Crown, Plus, Minus, PenLine, Check } from 'lucide-react';
import { useRestaurant, tierFor } from '../../context/RestaurantContext';

const fmt = (n) => Math.round(n || 0).toLocaleString('vi-VN');
const fmtM = (n) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr` : fmt(n));
const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('vi-VN') : '—');
const daysSince = (iso) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 86400000) : null);
const norm = (p) => (p || '').replace(/\s/g, '');
const TIER_CLS = { MEMBER: 'tier-member', SILVER: 'tier-silver', GOLD: 'tier-gold', DIAMOND: 'tier-diamond' };
const RES_STATUS = { PENDING: 'Chờ xếp bàn', CONFIRMED: 'Đã xếp bàn', ARRIVED: 'Đã đến', CANCELLED: 'Đã hủy' };

export default function CustomersView() {
  const { customers, addCustomer, updateCustomer, adjustPoints, tiers, updateTier, reservations } = useRestaurant();
  const [tierFilter, setTierFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(window.location.search).get('customer'));
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', birthday: '' });
  const [editTiers, setEditTiers] = useState(false);
  const [pointDelta, setPointDelta] = useState(100);
  const [notice, setNotice] = useState('');

  const tierOf = (c) => tiers.find(t => t.key === c.tierOverride) || tierFor(c.spent, tiers);
  const sortedTiers = [...tiers].sort((a, b) => a.min - b.min);
  const list = customers
    .filter(c => tierFilter === 'ALL' || tierOf(c).key === tierFilter)
    .filter(c => !query || c.name.toLowerCase().includes(query.toLowerCase()) || norm(c.phone).includes(norm(query)) || c.id.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.spent - a.spent);
  const selected = customers.find(c => c.id === selectedId) || null;

  const flash = (t) => { setNotice(t); setTimeout(() => setNotice(''), 2500); };
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^0\d{9}$/.test(norm(form.phone))) return flash('Cần nhập tên và số điện thoại 10 số');
    if (customers.some(c => norm(c.phone) === norm(form.phone))) return flash('Số điện thoại đã có tài khoản');
    const c = addCustomer({ ...form, name: form.name.trim() });
    setForm({ name: '', phone: '', email: '', birthday: '' });
    setShowForm(false);
    setSelectedId(c.id);
    flash(`Đã tạo tài khoản ${c.id}`);
  };

  const newThisMonth = customers.filter(c => c.joinedAt?.slice(0, 7) === new Date().toISOString().slice(0, 7)).length;
  const birthdaysThisMonth = customers.filter(c => c.birthday && Number(c.birthday.slice(5, 7)) === new Date().getMonth() + 1);
  const totalPoints = customers.reduce((n, c) => n + c.points, 0);

  return (
    <main className="mg-content mg-floor">
      <div className="cu-main">
        {/* Hạng hội viên */}
        <section className="mg-card">
          <div className="mg-card-head">
            <h2><Crown size={17} /> Hạng hội viên</h2>
            <button className="mg-btn-ghost small" onClick={() => setEditTiers(e => !e)}>
              {editTiers ? <><Check size={14} /> Xong</> : <><PenLine size={14} /> Sửa ngưỡng hạng</>}
            </button>
          </div>
          <div className="cu-tiers">
            {sortedTiers.map(t => {
              const count = customers.filter(c => tierOf(c).key === t.key).length;
              return (
                <button key={t.key} className={`cu-tier ${TIER_CLS[t.key]} ${tierFilter === t.key ? 'active' : ''}`} onClick={() => !editTiers && setTierFilter(f => f === t.key ? 'ALL' : t.key)}>
                  <div className="cu-tier-top">
                    <span className={`cu-badge ${TIER_CLS[t.key]}`}>{t.label}</span>
                    <strong>{count}</strong>
                  </div>
                  {editTiers ? (
                    <div className="cu-tier-edit" onClick={e => e.stopPropagation()}>
                      <label>Chi tiêu từ (đ)
                        <input type="number" min="0" step="500000" value={t.min} disabled={t.min === 0 && t.key === sortedTiers[0].key} onChange={e => updateTier(t.key, { min: Number(e.target.value) })} />
                      </label>
                      <label>Tích điểm (%)
                        <input type="number" min="0" max="30" value={t.rate} onChange={e => updateTier(t.key, { rate: Number(e.target.value) })} />
                      </label>
                    </div>
                  ) : (
                    <>
                      <span className="cu-tier-min">{t.min ? `Từ ${fmtM(t.min)} / 12 tháng` : 'Mặc định khi đăng ký'}</span>
                      <span className="cu-tier-perk">{t.perk}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Danh sách khách */}
        <section className="mg-card">
          <div className="mg-card-head">
            <div className="cu-summary">
              <span><strong>{customers.length}</strong> khách</span>
              <span><strong>{newThisMonth}</strong> mới tháng này</span>
              <span><strong>{birthdaysThisMonth.length}</strong> sinh nhật tháng này</span>
              <span><strong>{fmt(totalPoints)}</strong> điểm đang lưu hành</span>
            </div>
            <div className="mg-toolbar">
              <label className="mg-search"><Search size={15} /><input placeholder="Tìm tên, SĐT, mã KH" value={query} onChange={e => setQuery(e.target.value)} /></label>
              <button className="mg-btn-dark" onClick={() => setShowForm(true)}><UserPlus size={15} /> Thêm khách</button>
            </div>
          </div>

          {notice && <div className="mg-toast ok">{notice}</div>}

          {showForm && (
            <form className="mg-inline-form" onSubmit={submit}>
              <input placeholder="Họ và tên" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <input placeholder="Số điện thoại" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              <input placeholder="Email (không bắt buộc)" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              <input type="date" title="Ngày sinh" value={form.birthday} onChange={e => setForm({ ...form, birthday: e.target.value })} />
              <button type="submit" className="mg-btn-dark small">Tạo tài khoản</button>
              <button type="button" className="mg-icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button>
            </form>
          )}

          {tierFilter !== 'ALL' && (
            <div className="cu-filter-chip">
              Đang lọc hạng <strong>{tiers.find(t => t.key === tierFilter)?.label}</strong>
              <button onClick={() => setTierFilter('ALL')}><X size={13} /></button>
            </div>
          )}

          <table className="mg-table cu-table">
            <thead>
              <tr><th>Khách hàng</th><th>Điện thoại</th><th>Hạng</th><th className="num">Chi tiêu 12 th</th><th className="num">Điểm</th><th className="num">Lượt</th><th>Lần cuối</th><th></th></tr>
            </thead>
            <tbody>
              {list.map(c => {
                const t = tierOf(c);
                const d = daysSince(c.lastVisit);
                return (
                  <tr key={c.id} className={`cu-row ${c.id === selectedId ? 'active' : ''} ${c.status === 'LOCKED' ? 'is-locked' : ''}`} onClick={() => setSelectedId(c.id)}>
                    <td>
                      <div className="mg-person">
                        <span className={`mg-avatar ${TIER_CLS[t.key]}`}>{c.name.split(' ').pop()[0]}</span>
                        <div><strong>{c.name}</strong><span>{c.id}{c.source === 'Website' ? ' · Website' : ''}</span></div>
                      </div>
                    </td>
                    <td>{c.phone}</td>
                    <td><span className={`cu-badge ${TIER_CLS[t.key]}`}>{t.label}</span></td>
                    <td className="num">{fmt(c.spent)}đ</td>
                    <td className="num">{fmt(c.points)}</td>
                    <td className="num">{c.visits}</td>
                    <td className="mg-muted">{d === null ? 'Chưa đến' : d === 0 ? 'Hôm nay' : `${d} ngày trước`}</td>
                    <td>{c.status === 'LOCKED' && <span className="mg-acc-status off"><Lock size={12} /> Khóa</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <p className="mg-muted cu-empty">Không tìm thấy khách hàng phù hợp.</p>}
        </section>
      </div>

      {/* Chi tiết khách hàng */}
      <aside className="mg-side">
        {selected ? <CustomerDetail
          c={selected}
          tier={tierOf(selected)}
          tiers={sortedTiers}
          reservations={reservations.filter(r => norm(r.phone) === norm(selected.phone)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))}
          pointDelta={pointDelta}
          setPointDelta={setPointDelta}
          onPoints={(delta) => { adjustPoints(selected.id, delta, 'điều chỉnh thủ công'); flash(`${delta > 0 ? 'Đã cộng' : 'Đã trừ'} ${Math.abs(delta)} điểm`); }}
          onUpdate={(patch) => updateCustomer(selected.id, patch)}
          onClose={() => setSelectedId(null)}
        /> : (
          <section className="mg-card cu-placeholder">
            <Crown size={28} />
            <p>Chọn một khách hàng để xem hồ sơ, hạng hội viên và lịch sử đặt bàn.</p>
          </section>
        )}
      </aside>
    </main>
  );
}

function CustomerDetail({ c, tier, tiers, reservations, pointDelta, setPointDelta, onPoints, onUpdate, onClose }) {
  const [note, setNote] = useState(c.note);
  React.useEffect(() => setNote(c.note), [c.id]);
  const next = tiers.find(t => t.min > c.spent);
  const base = [...tiers].reverse().find(t => t.min <= c.spent) || tiers[0];
  const progress = next ? Math.min(100, ((c.spent - base.min) / (next.min - base.min)) * 100) : 100;

  return (
    <>
      <section className={`mg-card cu-profile ${TIER_CLS[tier.key]}`}>
        <button className="cu-close" onClick={onClose} aria-label="Đóng"><X size={16} /></button>
        <div className="cu-profile-head">
          <span className={`mg-avatar big ${TIER_CLS[tier.key]}`}>{c.name.split(' ').pop()[0]}</span>
          <div>
            <h3>{c.name}</h3>
            <span className="mg-muted">{c.id} · Thành viên từ {fmtDate(c.joinedAt)}</span>
          </div>
        </div>
        <ul className="cu-contact">
          <li><Phone size={14} /> {c.phone}</li>
          <li><Mail size={14} /> {c.email || <span className="mg-muted">Chưa có email</span>}</li>
          <li><Cake size={14} /> {c.birthday ? fmtDate(c.birthday) : <span className="mg-muted">Chưa có ngày sinh</span>}</li>
        </ul>

        <div className="cu-tier-box">
          <div className="cu-tier-row">
            <span className={`cu-badge ${TIER_CLS[tier.key]}`}>{tier.label}</span>
            {c.tierOverride && <em className="cu-override">Gán thủ công</em>}
            <span className="mg-muted">Tích điểm {tier.rate}%</span>
          </div>
          <div className="cu-progress"><span style={{ width: `${progress}%` }} /></div>
          <span className="cu-progress-lbl">
            {next ? <>Còn <strong>{fmt(next.min - c.spent)} đ</strong> để lên hạng {next.label}</> : 'Đã đạt hạng cao nhất'}
          </span>
          <label className="cu-field">Đổi hạng
            <select value={c.tierOverride || ''} onChange={e => onUpdate({ tierOverride: e.target.value || null })}>
              <option value="">Tự động theo chi tiêu</option>
              {tiers.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </label>
        </div>

        <div className="cu-stats">
          <div><strong>{fmtM(c.spent)}</strong><span>Chi tiêu 12 th</span></div>
          <div><strong>{c.visits}</strong><span>Lượt đến</span></div>
          <div><strong>{c.visits ? fmtM(c.spent / c.visits) : '—'}</strong><span>TB / lượt</span></div>
        </div>

        <div className="cu-points">
          <div>
            <span className="mg-muted">Điểm hiện có</span>
            <strong>{fmt(c.points)}</strong>
          </div>
          <div className="cu-points-adjust">
            <input type="number" min="1" value={pointDelta} onChange={e => setPointDelta(Math.max(1, Number(e.target.value) || 1))} />
            <button className="mg-icon-btn" title="Trừ điểm" onClick={() => onPoints(-pointDelta)}><Minus size={15} /></button>
            <button className="mg-icon-btn" title="Cộng điểm" onClick={() => onPoints(pointDelta)}><Plus size={15} /></button>
          </div>
        </div>

        <label className="cu-field">Ghi chú
          <textarea rows={2} value={note} onChange={e => setNote(e.target.value)} onBlur={() => note !== c.note && onUpdate({ note })} placeholder="Sở thích, dị ứng, lưu ý phục vụ…" />
        </label>

        <button className={`mg-btn-ghost cu-lock ${c.status === 'ACTIVE' ? 'danger' : ''}`} onClick={() => onUpdate({ status: c.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' })}>
          {c.status === 'ACTIVE' ? <><Lock size={15} /> Khóa tài khoản</> : <><Unlock size={15} /> Mở khóa tài khoản</>}
        </button>
      </section>

      <section className="mg-card">
        <h3 className="mg-side-title"><CalendarClock size={15} /> Lịch sử đặt bàn ({reservations.length})</h3>
        {reservations.length === 0 ? <p className="mg-muted">Chưa có đơn đặt bàn trên hệ thống.</p> : (
          <ul className="cu-res">
            {reservations.map(r => (
              <li key={r.id}>
                <div><strong>{fmtDate(r.date)} · {r.time}</strong><span>{r.guests} khách · {r.area || 'Chưa chọn khu'}{r.tableName ? ` · ${r.tableName}` : ''}</span></div>
                <em className={`cu-res-st st-${r.status.toLowerCase()}`}>{RES_STATUS[r.status]}</em>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
