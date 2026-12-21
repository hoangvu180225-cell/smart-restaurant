import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { X, LogIn, AlertCircle } from 'lucide-react';
import { useRestaurant, ROLE_HOME, DEMO_PASSWORD } from '../context/RestaurantContext';

const DB_TEST_ACCOUNTS = [
  { username: 'admin', name: 'Nguyễn Hoàng Admin', role: 'Admin / Quản lý', path: '/dashboard' },
  { username: 'staff1', name: 'Phạm Minh Phục Vụ', role: 'Phục vụ', path: '/staff' },
  { username: 'chef1', name: 'Lê Quốc Bếp Trưởng', role: 'Trạm bếp', path: '/kds' },
  { username: 'customer1', name: 'Vũ Quốc Khách VIP', role: 'Khách đặt bàn', path: '/' },
  { username: 'guest_qr', name: 'Khách Quét QR Tại Bàn', role: 'Gọi món QR', path: '/order' },
];

export default function LoginModal({ onClose }) {
  const { loginStaff } = useRestaurant();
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

  return createPortal(
    <div className="login-overlay" onMouseDown={onClose}>
      <div className="login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="login-close" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        <div className="brand-monogram login-mark"><span>S</span></div>
        <h3 id="login-title" className="login-title">Đăng nhập hệ thống</h3>
        <p className="login-sub">Hệ thống tự chuyển đến trang làm việc theo vai trò của tài khoản.</p>

        <form onSubmit={submit} className="login-form">
          <label className="field-label" htmlFor="lg-user">Tên đăng nhập hoặc mã nhân viên</label>
          <input id="lg-user" className="field-input" value={username} autoFocus
            onChange={(e) => { setUsername(e.target.value); setError(''); }} placeholder="VD: manager1" />
          <label className="field-label" htmlFor="lg-pass">Mật khẩu</label>
          <input id="lg-pass" type="password" className="field-input" value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }} placeholder="•••••••••••" />

          {error && <div className="rs-error" role="alert"><AlertCircle size={15} /><span>{error}</span></div>}

          <button type="submit" className="btn-submit-reservation login-submit">
            <LogIn size={16} /><span>ĐĂNG NHẬP</span>
          </button>
        </form>

        <div className="login-demo">
          <span className="login-demo-title">5 tài khoản test DB · mật khẩu password123</span>
          {DB_TEST_ACCOUNTS.map(acc => (
            <button key={acc.username} type="button" className="login-demo-item"
              onClick={() => { setUsername(acc.username); setPassword('password123'); setError(''); }}>
              <strong>{acc.username}</strong>
              <span>{acc.name}</span>
              <em>{acc.role} → {acc.path}</em>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
