import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

export default function Navbar({ onBookClick }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`nav-header ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className="nav-container">
        {/* Brand Logotype matching Figma SavorRestaurant */}
        <a href="#" className="brand-logo">
          <div className="brand-monogram">
            <span>S</span>
          </div>
          <div className="brand-text-group">
            <span className="brand-title">SavorRestaurant</span>
            <span className="brand-subtitle">FINE DINING & HOSPITALITY</span>
          </div>
        </a>

        {/* Navigation links matching Figma */}
        <nav className="nav-links">
          <a href="#" className="nav-link active">Home</a>
          <a href="#menu" className="nav-link">Menu</a>
          <a href="#spaces" className="nav-link">Dining Spaces</a>
          <a href="#floor-plans" className="nav-link">Floor Plans</a>
          <a href="#dat-ban" className="nav-link">Reservation</a>
          <a href="#membership" className="nav-link">Membership</a>
        </nav>

        {/* Guest actions matching Figma */}
        <div className="nav-actions">
          <a href="#login" className="btn-login-text">
            LOGIN
          </a>
          <button onClick={onBookClick} className="btn-book-table">
            Book a table
          </button>
        </div>
      </div>
    </header>
  );
}

