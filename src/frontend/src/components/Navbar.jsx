import React, { useState, useEffect } from 'react';
import LoginModal from './LoginModal';

const SECTIONS = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'menu', label: 'Thực đơn' },
  { id: 'spaces', label: 'Không gian' },
  { id: 'floor-plans', label: 'Bàn trống' },
  { id: 'dat-ban', label: 'Đặt bàn' },
  { id: 'membership', label: 'Hội viên' },
];

export default function Navbar({ onBookClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [showLogin, setShowLogin] = useState(() => window.location.hash === '#login'); // link /#login mở thẳng form đăng nhập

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

  const goTo = (e, id) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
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
          <button className="btn-login-text" onClick={() => setShowLogin(true)}>
            ĐĂNG NHẬP
          </button>
          <button onClick={onBookClick} className="btn-book-table">
            Đặt bàn
          </button>
        </div>
      </div>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </header>
  );
}
