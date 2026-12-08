import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

const STATIONS = ['Bếp Nóng', 'Bếp Lạnh', 'Quầy Bar'];

export default function MenuConfigView() {
  const { menu, updateMenuItem, addMenuItem, toggleOutOfStock } = useRestaurant();
  const categories = useMemo(() => [...new Set(menu.map(m => m.category))], [menu]);
  const [cat, setCat] = useState('ALL');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', category: categories[0], station: 'Bếp Nóng' });

  const list = menu
    .filter(m => cat === 'ALL' || m.category === cat)
    .filter(m => !query || m.name.toLowerCase().includes(query.toLowerCase()));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !Number(form.price)) return;
    addMenuItem({ ...form, name: form.name.trim(), price: Number(form.price) });
    setForm({ name: '', price: '', category: categories[0], station: 'Bếp Nóng' });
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
        <button className="mg-btn-ghost full"><Plus size={14} /> Thêm danh mục</button>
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
          <form className="mg-inline-form" onSubmit={submit}>
            <input placeholder="Tên món" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Giá bán (đ)" inputMode="numeric" value={form.price} onChange={e => setForm({ ...form, price: e.target.value.replace(/\D/g, '') })} />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={form.station} onChange={e => setForm({ ...form, station: e.target.value })}>
              {STATIONS.map(s => <option key={s}>{s}</option>)}
            </select>
            <button type="submit" className="mg-btn-dark small">Lưu món</button>
            <button type="button" className="mg-icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button>
          </form>
        )}

        <table className="mg-table">
          <thead>
            <tr><th>Món</th><th>Danh mục</th><th>Trạm chế biến</th><th>Giá bán</th><th>Tình trạng</th></tr>
          </thead>
          <tbody>
            {list.map(m => (
              <tr key={m.id} className={m.isOutOfStock ? 'is-locked' : ''}>
                <td>
                  <div className="mg-dish">
                    <img src={m.image} alt="" />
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
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
