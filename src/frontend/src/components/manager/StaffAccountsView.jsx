import React, { useState } from 'react';
import { Search, UserPlus, Lock, Unlock, KeyRound, PenLine, X } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export const ROLES = {
  MANAGER: { label: 'Quản lý', cls: 'role-manager' },
  CASHIER: { label: 'Thu ngân', cls: 'role-cashier' },
  WAITER: { label: 'Phục vụ', cls: 'role-waiter' },
  CHEF: { label: 'Bếp', cls: 'role-chef' },
};

export default function StaffAccountsView() {
  const { staff, updateStaff, addStaff } = useRestaurant();
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', role: 'WAITER', shift: 'Ca tối' });
  const [notice, setNotice] = useState('');

  const list = staff
    .filter(s => roleFilter === 'ALL' || s.role === roleFilter)
    .filter(s => !query || s.name.toLowerCase().includes(query.toLowerCase()) || s.phone.includes(query));

  const flash = (t) => { setNotice(t); setTimeout(() => setNotice(''), 2500); };
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addStaff({ ...form, name: form.name.trim() });
    setForm({ name: '', phone: '', role: 'WAITER', shift: 'Ca tối' });
    setShowForm(false);
    flash('Đã tạo tài khoản và gửi mật khẩu tạm qua SMS');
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
          <form className="mg-inline-form" onSubmit={submit}>
            <input placeholder="Họ và tên" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Số điện thoại" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
            </select>
            <select value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })}>
              <option>Ca sáng</option><option>Ca tối</option><option>Cả ngày</option>
            </select>
            <button type="submit" className="mg-btn-dark small">Tạo tài khoản</button>
            <button type="button" className="mg-icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button>
          </form>
        )}

        <table className="mg-table">
          <thead>
            <tr><th>Nhân viên</th><th>Vai trò</th><th>Số điện thoại</th><th>Ca làm</th><th>Đăng nhập gần nhất</th><th>Trạng thái</th><th></th></tr>
          </thead>
          <tbody>
            {list.map(s => (
              <tr key={s.id} className={s.status === 'LOCKED' ? 'is-locked' : ''}>
                <td>
                  <div className="mg-person">
                    <span className="mg-avatar">{s.name.split(' ').pop()[0]}</span>
                    <div><strong>{s.name}</strong><span>{s.id}</span></div>
                  </div>
                </td>
                <td><span className={`mg-role ${ROLES[s.role].cls}`}>{ROLES[s.role].label}</span></td>
                <td>{s.phone}</td>
                <td>{s.shift}</td>
                <td className={s.lastLogin === 'Đang trực' ? 'mg-online' : 'mg-muted'}>{s.lastLogin}</td>
                <td><span className={`mg-acc-status ${s.status === 'ACTIVE' ? 'on' : 'off'}`}>{s.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}</span></td>
                <td>
                  <div className="mg-row-actions">
                    <button className="mg-icon-btn" title="Sửa"><PenLine size={15} /></button>
                    <button className="mg-icon-btn" title="Đặt lại mật khẩu" onClick={() => flash(`Đã gửi mật khẩu tạm cho ${s.name}`)}><KeyRound size={15} /></button>
                    <button
                      className="mg-icon-btn"
                      title={s.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
                      onClick={() => updateStaff(s.id, { status: s.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' })}
                    >
                      {s.status === 'ACTIVE' ? <Lock size={15} /> : <Unlock size={15} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
