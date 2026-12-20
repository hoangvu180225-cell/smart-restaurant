import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { X, LogIn, AlertCircle } from 'lucide-react';
import { useRestaurant, ROLE_HOME, DEMO_PASSWORD } from '../context/RestaurantContext';

export default function LoginModal({ onClose }) {
  const { staff, loginStaff } = useRestaurant();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    const res = await loginStaff(username, password);
    if (res.error) return setError(res.error);
    navigate(res.path);
  };

  // Mỗi vai trò một tài khoản mẫu để chọn nhanh
  const demo = Object.keys(ROLE_HOME)
    .map(role => staff.find(s => s.role === role && s.status === 'ACTIVE'))
    .filter(Boolean);

  return createPortal(
    <div className="login-overlay" onMouseDown={onClose}>
      <div className="login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="login-close" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        <div className="brand-monogram login-mark"><span>S</span></div>
        <h3 id="login-title" className="login-title">Đăng nhập nhân viên</h3>
        <p className="login-sub">Hệ thống tự chuyển đến trang làm việc theo vai trò của tài khoản.</p>

        <form onSubmit={submit} className="login-form">
          <label className="field-label" htmlFor="lg-user">Mã nhân viên hoặc số điện thoại</label>
          <input id="lg-user" className="field-input" value={username} autoFocus
            onChange={(e) => { setUsername(e.target.value); setError(''); }} placeholder="VD: NV02" />
          <label className="field-label" htmlFor="lg-pass">Mật khẩu</label>
          <input id="lg-pass" type="password" className="field-input" value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }} placeholder="••••••" />

          {error && <div className="rs-error" role="alert"><AlertCircle size={15} /><span>{error}</span></div>}

          <button type="submit" className="btn-submit-reservation login-submit">
            <LogIn size={16} /><span>ĐĂNG NHẬP</span>
          </button>
        </form>

        <div className="login-demo">
          <span className="login-demo-title">Tài khoản demo · mật khẩu {DEMO_PASSWORD}</span>
          {demo.map(s => (
            <button key={s.id} type="button" className="login-demo-item"
              onClick={() => { setUsername(s.id); setPassword(DEMO_PASSWORD); setError(''); }}>
              <strong>{s.id}</strong>
              <span>{s.name}</span>
              <em>{ROLE_HOME[s.role].label} → {ROLE_HOME[s.role].path}</em>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
