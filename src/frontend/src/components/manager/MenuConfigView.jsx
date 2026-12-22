import React, { useMemo, useState } from 'react';
import { Plus, Search, ImagePlus, Trash2 } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import { apiRequest, getAuthToken } from '../../services/apiClient';
import FormModal from '../common/FormModal';

const STATIONS = ['Bếp Nóng', 'Bếp Lạnh', 'Quầy Bar'];
const PRESET_IMAGES = [
  { label: 'Cá chẽm', url: '/assets/plated_seabass.jpg' },
  { label: 'Bò Wagyu', url: '/assets/wagyu_dish.jpg' },
  { label: 'Súp & Không gian', url: '/assets/hero_ambience.jpg' },
  { label: 'Rượu & VIP', url: '/assets/vip_dining.jpg' },
  { label: 'Hải sản', url: '/assets/rice_terrace_hero.jpg' },
];

export default function MenuConfigView() {
  const { menu, updateMenuItem, addMenuItem, deleteMenuItem, toggleOutOfStock } = useRestaurant();
  const [notice, setNotice] = useState(null);
  const [extraCats, setExtraCats] = useState([]);
  const categories = useMemo(() => [...new Set([...menu.map(m => m.category), ...extraCats])], [menu, extraCats]);
  const [cat, setCat] = useState('ALL');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showCatForm, setShowCatForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [form, setForm] = useState({ name: '', price: '', category: categories[0], station: 'Bếp Nóng', image: PRESET_IMAGES[0].url });

  const handleAddCategory = (e) => {
    e.preventDefault();
    const clean = newCatName.trim();
    if (!clean) return;
    if (!categories.includes(clean)) {
      setExtraCats(prev => [...prev, clean]);
    }
    if (getAuthToken()) {
      apiRequest('/menu/categories', { method: 'POST', body: { name: clean } }).catch(() => {});
    }
    setCat(clean);
    setNewCatName('');
    setShowCatForm(false);
  };

  const handleImageFile = (file, onDone) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' && onDone(reader.result);
    reader.readAsDataURL(file);
  };

  const list = menu
    .filter(m => cat === 'ALL' || m.category === cat)
    .filter(m => !query || m.name.toLowerCase().includes(query.toLowerCase()));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !Number(form.price)) return;
    addMenuItem({ ...form, name: form.name.trim(), price: Number(form.price), image: form.image.trim() || PRESET_IMAGES[0].url });
    setForm({ name: '', price: '', category: categories[0], station: 'Bếp Nóng', image: PRESET_IMAGES[0].url });
    setShowForm(false);
  };

  return (
    <main className="mg-content mg-menu">
      <aside className="mg-card mg-cat-list">
        <h3 className="mg-side-title">Danh mục</h3>
        <button className={`mg-cat-row ${cat === 'ALL' ? 'active' : ''}`} onClick={() => setCat('ALL')}>
          <span>Tất cả món</span><em>{menu.length}</em>
        </button>
        {categories.map(c => (
          <button key={c} className={`mg-cat-row ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            <span>{c}</span><em>{menu.filter(m => m.category === c).length}</em>
          </button>
        ))}
        <button type="button" className="mg-btn-ghost full" onClick={() => setShowCatForm(true)}><Plus size={14} /> Thêm danh mục</button>
        {showCatForm && (
          <FormModal
            title="Thêm danh mục thực đơn"
            subtitle="Tạo nhóm món mới hiển thị trên thực đơn và màn hình gọi món"
            onClose={() => setShowCatForm(false)}
          >
            <form className="mg-fm-body" onSubmit={handleAddCategory}>
              <div className="mg-fm-field">
                <label>Tên danh mục</label>
                <input placeholder="VD: Món Tráng Miệng, Hải Sản Tươi..." value={newCatName} onChange={e => setNewCatName(e.target.value)} autoFocus required />
              </div>
              <div className="mg-fm-actions">
                <button type="button" className="mg-btn-ghost small" onClick={() => setShowCatForm(false)}>Hủy</button>
                <button type="submit" className="mg-btn-dark small">Lưu danh mục</button>
              </div>
            </form>
          </FormModal>
        )}
      </aside>

      <section className="mg-card">
        <div className="mg-card-head">
          <div>
            <h2>{cat === 'ALL' ? 'Tất cả món' : cat}</h2>
            <span className="mg-muted">{list.length} món · {menu.filter(m => m.isOutOfStock).length} món đang tạm hết</span>
          </div>
          <div className="mg-toolbar">
            <label className="mg-search"><Search size={15} /><input placeholder="Tìm món" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <button className="mg-btn-dark" onClick={() => setShowForm(true)}><Plus size={15} /> Thêm món</button>
          </div>
        </div>

        {showForm && (
          <FormModal
            title="Thêm món mới"
            subtitle="Nhập thông tin món ăn và chọn ảnh hiển thị trên thực đơn"
            onClose={() => setShowForm(false)}
          >
            <form className="mg-fm-body" onSubmit={submit}>
              <div className="mg-fm-field">
                <label>Tên món</label>
                <input placeholder="VD: Thăn Bò Wagyu Nướng" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus required />
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Giá bán (đ)</label>
                  <input placeholder="350000" inputMode="numeric" value={form.price} onChange={e => setForm({ ...form, price: e.target.value.replace(/\D/g, '') })} required />
                </div>
                <div className="mg-fm-field">
                  <label>Trạm chế biến KDS</label>
                  <select value={form.station} onChange={e => setForm({ ...form, station: e.target.value })}>
                    {STATIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="mg-fm-field">
                <label>Danh mục</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Ảnh mẫu</label>
                  <select
                    value={PRESET_IMAGES.some(p => p.url === form.image) ? form.image : ''}
                    onChange={e => e.target.value && setForm({ ...form, image: e.target.value })}
                  >
                    <option value="">-- Chọn ảnh mẫu --</option>
                    {PRESET_IMAGES.map(p => <option key={p.url} value={p.url}>{p.label}</option>)}
                  </select>
                </div>
                <div className="mg-fm-field">
                  <label>Tải ảnh từ máy</label>
                  <label className="mg-btn-ghost small" style={{ cursor: 'pointer', justifyContent: 'center', height: 37 }}>
                    <ImagePlus size={14} /> Chọn file ảnh
                    <input type="file" accept="image/*" hidden onChange={e => handleImageFile(e.target.files?.[0], (url) => setForm(f => ({ ...f, image: url })))} />
                  </label>
                </div>
              </div>
              <div className="mg-fm-field">
                <label>Hoặc URL ảnh</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input style={{ flex: 1 }} placeholder="/assets/..." value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} />
                  {form.image && <img src={form.image} alt="" style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 8, border: '1px solid #cbd5e1' }} />}
                </div>
              </div>
              <div className="mg-fm-actions">
                <button type="button" className="mg-btn-ghost small" onClick={() => setShowForm(false)}>Hủy</button>
                <button type="submit" className="mg-btn-dark small">Lưu món</button>
              </div>
            </form>
          </FormModal>
        )}

        {notice && <div className={`mg-toast ${notice.type}`}>{notice.text}</div>}
        <table className="mg-table">
          <thead>
            <tr><th>Món</th><th>Danh mục</th><th>Trạm chế biến</th><th>Giá bán</th><th>Tình trạng</th><th></th></tr>
          </thead>
          <tbody>
            {list.map(m => (
              <tr key={m.id} className={m.isOutOfStock ? 'is-locked' : ''}>
                <td>
                  <div className="mg-dish">
                    <label title="Bấm để đổi ảnh món" style={{ cursor: 'pointer', position: 'relative' }}>
                      <img src={m.image} alt="" />
                      <input type="file" accept="image/*" hidden onChange={e => handleImageFile(e.target.files?.[0], (url) => updateMenuItem(m.id, { image: url }))} />
                    </label>
                    <div><strong>{m.name}</strong>{m.tag && <span>{m.tag}</span>}</div>
                  </div>
                </td>
                <td>
                  <select className="mg-cell-select" value={m.category} onChange={e => updateMenuItem(m.id, { category: e.target.value })}>
                    {categories.map(c => <option key={c}>{c}</option>)}
                  </select>
                </td>
                <td>
                  <select className="mg-cell-select" value={m.station} onChange={e => updateMenuItem(m.id, { station: e.target.value })}>
                    {STATIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <div className="mg-price-input">
                    <input
                      value={Math.round(m.price).toLocaleString('vi-VN')}
                      onChange={e => updateMenuItem(m.id, { price: Number(e.target.value.replace(/\D/g, '')) || 0 })}
                    />
                    <span>đ</span>
                  </div>
                </td>
                <td>
                  <button className={`mg-switch ${m.isOutOfStock ? '' : 'on'}`} onClick={() => toggleOutOfStock(m.id)}>
                    <i />
                    <span>{m.isOutOfStock ? 'Tạm hết' : 'Đang bán'}</span>
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    className="mg-icon-btn"
                    title="Xóa món"
                    onClick={async () => {
                      const res = await deleteMenuItem(m.id);
                      if (res?.error) {
                        setNotice({ type: 'error', text: res.error });
                        setTimeout(() => setNotice(null), 3500);
                      } else {
                        setNotice({ type: 'ok', text: `Đã xóa món "${m.name}"` });
                        setTimeout(() => setNotice(null), 2500);
                      }
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
