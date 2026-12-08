import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Smartphone, ChefHat, LayoutDashboard, QrCode } from 'lucide-react';

const SECTIONS = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'menu', label: 'Thực đơn' },
  { id: 'spaces', label: 'Không gian' },
  { id: 'floor-plans', label: 'Bàn trống' },
  { id: 'dat-ban', label: 'Đặt bàn' },
  { id: 'membership', label: 'Hội viên' },
];

const STAFF_LINKS = [
  { to: '/staff', label: 'App nhân viên phục vụ', icon: Smartphone },
  { to: '/kds', label: 'Màn hình bếp (KDS)', icon: ChefHat },
  { to: '/dashboard', label: 'Dashboard quản lý', icon: LayoutDashboard },
  { to: '/order?table=T03', label: 'Gọi món tại bàn (QR)', icon: QrCode },
];

export default function Navbar({ onBookClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      // Đánh dấu mục đang xem
      const current = SECTIONS.filter(s => {
        const el = document.getElementById(s.id);
        return el && el.getBoundingClientRect().top <= 120;
      }).pop();
      if (current) setActive(current.id);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const goTo = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`nav-header ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className="nav-container">
        <a href="#home" className="brand-logo" onClick={(e) => goTo(e, 'home')}>
          <div className="brand-monogram">
            <span>S</span>
          </div>
          <div className="brand-text-group">
            <span className="brand-title">SmartRestaurant</span>
            <span className="brand-subtitle">FINE DINING & HOSPITALITY</span>
          </div>
        </a>

        <nav className="nav-links">
          {SECTIONS.map(s => (
            <a key={s.id} href={`#${s.id}`} className={`nav-link ${active === s.id ? 'active' : ''}`} onClick={(e) => goTo(e, s.id)}>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <div className="nav-staff" ref={menuRef}>
            <button className="btn-login-text" onClick={() => setMenuOpen(o => !o)}>
              NHÂN VIÊN <ChevronDown size={14} />
            </button>
            {menuOpen && (
              <div className="nav-staff-menu">
                {STAFF_LINKS.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className="nav-staff-item" onClick={() => setMenuOpen(false)}>
                    <Icon size={16} />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <button onClick={onBookClick} className="btn-book-table">
            Đặt bàn
          </button>
        </div>
      </div>
    </header>
  );
}
