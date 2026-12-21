import React, { useState } from 'react';
import { Search, UserPlus, Lock, Unlock, KeyRound, PenLine, X, Check } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';
import FormModal from '../common/FormModal';

export const ROLES = {
  ADMIN: { label: 'Admin', cls: 'role-manager' },
  MANAGER: { label: 'Quản lý', cls: 'role-manager' },
  STAFF_CONCIERGE: { label: 'Phục vụ', cls: 'role-waiter' },
  CASHIER: { label: 'Thu ngân', cls: 'role-cashier' },
  WAITER: { label: 'Phục vụ', cls: 'role-waiter' },
  CHEF: { label: 'Bếp', cls: 'role-chef' },
};

const CREATABLE_ROLES = ['MANAGER', 'STAFF_CONCIERGE', 'CHEF', 'ADMIN'];

export default function StaffAccountsView() {
  const { staff, updateStaff, addStaff } = useRestaurant();
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ username: '', password: 'password123', name: '', phone: '', role: 'STAFF_CONCIERGE', shift: 'Ca tối' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', role: 'STAFF_CONCIERGE', shift: 'Ca tối' });
  const [notice, setNotice] = useState('');

  const startEdit = (s) => {
    setEditingId(s.id);
    setEditForm({ name: s.name, phone: s.phone, role: s.role, shift: s.shift || 'Ca tối' });
  };
  const saveEdit = (id) => {
    if (!editForm.name.trim()) return;
    updateStaff(id, { ...editForm, name: editForm.name.trim() });
    setEditingId(null);
    flash('Đã cập nhật thông tin nhân viên');
  };

  const list = staff
    .filter(s => roleFilter === 'ALL' || s.role === roleFilter)
    .filter(s => !query || s.name.toLowerCase().includes(query.toLowerCase()) || s.phone.includes(query) || (s.username || '').toLowerCase().includes(query.toLowerCase()));

  const flash = (t) => { setNotice(t); setTimeout(() => setNotice(''), 2500); };
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.username.trim() || !form.password.trim()) return;
    addStaff({
      ...form,
      username: form.username.trim(),
      password: form.password.trim(),
      name: form.name.trim(),
    });
    setForm({ username: '', password: 'password123', name: '', phone: '', role: 'STAFF_CONCIERGE', shift: 'Ca tối' });
    setShowForm(false);
    flash(`Đã tạo tài khoản "${form.username.trim()}" và lưu vào hệ thống`);
  };

  const onShift = staff.filter(s => s.lastLogin === 'Đang trực').length;

  return (
    <main className="mg-content mg-single">
      <div className="mg-kpi-row">
        <div className="mg-card mg-kpi"><span>Tổng nhân viên</span><strong>{staff.length}</strong></div>
        <div className="mg-card mg-kpi"><span>Đang trong ca</span><strong className="ok">{onShift}</strong></div>
        <div className="mg-card mg-kpi"><span>Phục vụ / Bếp</span><strong>{staff.filter(s => s.role === 'WAITER').length} / {staff.filter(s => s.role === 'CHEF').length}</strong></div>
        <div className="mg-card mg-kpi"><span>Tài khoản bị khóa</span><strong className="warn">{staff.filter(s => s.status === 'LOCKED').length}</strong></div>
      </div>

      <section className="mg-card">
        <div className="mg-card-head">
          <div className="mg-segment">
            <button className={roleFilter === 'ALL' ? 'active' : ''} onClick={() => setRoleFilter('ALL')}>Tất cả</button>
            {Object.entries(ROLES).map(([k, r]) => (
              <button key={k} className={roleFilter === k ? 'active' : ''} onClick={() => setRoleFilter(k)}>{r.label}</button>
            ))}
          </div>
          <div className="mg-toolbar">
            <label className="mg-search"><Search size={15} /><input placeholder="Tìm tên, số điện thoại" value={query} onChange={e => setQuery(e.target.value)} /></label>
            <button className="mg-btn-dark" onClick={() => setShowForm(true)}><UserPlus size={15} /> Thêm nhân viên</button>
          </div>
        </div>

        {notice && <div className="mg-toast ok">{notice}</div>}

        {showForm && (
          <FormModal
            title="Thêm tài khoản nhân viên"
            subtitle="Tài khoản được lưu vào PostgreSQL để đăng nhập hệ thống theo vai trò"
            onClose={() => setShowForm(false)}
          >
            <form className="mg-fm-body" onSubmit={submit}>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Tên đăng nhập</label>
                  <input placeholder="VD: staff2" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} autoFocus required />
                </div>
                <div className="mg-fm-field">
                  <label>Mật khẩu</label>
                  <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                </div>
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Họ và tên</label>
                  <input placeholder="Nguyễn Văn A" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="mg-fm-field">
                  <label>Số điện thoại</label>
                  <input placeholder="0901 234 567" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Vai trò</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    {CREATABLE_ROLES.map(k => <option key={k} value={k}>{ROLES[k].label}</option>)}
                  </select>
                </div>
                <div className="mg-fm-field">
                  <label>Ca làm việc</label>
                  <select value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })}>
                    <option>Ca sáng</option><option>Ca tối</option><option>Cả ngày</option>
                  </select>
                </div>
              </div>
              <div className="mg-fm-actions">
                <button type="button" className="mg-btn-ghost small" onClick={() => setShowForm(false)}>Hủy</button>
                <button type="submit" className="mg-btn-dark small">Tạo tài khoản</button>
              </div>
            </form>
          </FormModal>
        )}

        <table className="mg-table">
          <thead>
            <tr><th>Nhân viên</th><th>Vai trò</th><th>Số điện thoại</th><th>Ca làm</th><th>Đăng nhập gần nhất</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {list.map(s => {
              const isEditing = editingId === s.id;
              return (
                <tr key={s.id} className={s.status === 'LOCKED' ? 'is-locked' : ''}>
                  <td>
                    <div className="mg-person">
                      <span className="mg-avatar">{s.name.split(' ').pop()[0]}</span>
                      {isEditing ? (
                        <input className="mg-cell-input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                      ) : (
                        <div><strong>{s.name}</strong><span>{s.username ? `@${s.username} · ` : ''}{s.id}</span></div>
                      )}
                    </div>
                  </td>
                  <td>
                    {isEditing ? (
                      <select className="mg-cell-select" value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })}>
                        {CREATABLE_ROLES.map(k => <option key={k} value={k}>{ROLES[k].label}</option>)}
                      </select>
                    ) : (
                      <span className={`mg-role ${ROLES[s.role].cls}`}>{ROLES[s.role].label}</span>
                    )}
                  </td>
                  <td>
                    {isEditing ? (
                      <input className="mg-cell-input" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
                    ) : s.phone}
                  </td>
                  <td>
                    {isEditing ? (
                      <select className="mg-cell-select" value={editForm.shift} onChange={e => setEditForm({ ...editForm, shift: e.target.value })}>
                        <option>Ca sáng</option><option>Ca tối</option><option>Cả ngày</option>
                      </select>
                    ) : s.shift}
                  </td>
                  <td className={s.lastLogin === 'Đang trực' ? 'mg-online' : 'mg-muted'}>{s.lastLogin}</td>
                  <td><span className={`mg-acc-status ${s.status === 'ACTIVE' ? 'on' : 'off'}`}>{s.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}</span></td>
                  <td>
                    <div className="mg-row-actions">
                      {isEditing ? (
                        <>
                          <button type="button" className="mg-icon-btn" title="Lưu" onClick={() => saveEdit(s.id)}><Check size={15} /></button>
                          <button type="button" className="mg-icon-btn" title="Hủy" onClick={() => setEditingId(null)}><X size={15} /></button>
                        </>
                      ) : (
                        <>
                          <button type="button" className="mg-icon-btn" title="Sửa" onClick={() => startEdit(s)}><PenLine size={15} /></button>
                          <button type="button" className="mg-icon-btn" title="Đặt lại mật khẩu về password123" onClick={() => { updateStaff(s.id, { password: 'password123' }); flash(`Đã đặt lại mật khẩu về "password123" cho ${s.name}`); }}><KeyRound size={15} /></button>
                          <button
                            type="button"
                            className="mg-icon-btn"
                            title={s.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
                            onClick={() => updateStaff(s.id, { status: s.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' })}
                          >
                            {s.status === 'ACTIVE' ? <Lock size={15} /> : <Unlock size={15} />}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </main>
  );
}
