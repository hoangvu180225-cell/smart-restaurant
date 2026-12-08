import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export default function Hero({ onBookClick }) {
  const { tables } = useRestaurant();
  const free = tables.filter(t => t.status === 'AVAILABLE').length;
  const hour = new Date().getHours();
  const isOpen = (hour >= 11 && hour < 14) || (hour >= 17 && hour < 23);

  return (
    <section className="hero-editorial-figma" id="home">
      <div className="hero-container-figma">
        <div className="hero-left-col">
          <div className="hero-eyebrow">
            <span className="eyebrow-dash">—</span>
            <span className="eyebrow-text">ẨM THỰC THEO MÙA · PHỤC VỤ TẬN TÂM</span>
          </div>

          <h1 className="hero-headline-figma">
            Tinh hoa<br />
            ẩm thực,<br />
            trọn vẹn<br />
            phục vụ.
          </h1>

          <p className="hero-description-figma">
            Không gian thưởng thức ấm cúng, nơi nguyên liệu theo mùa, kỹ thuật chế biến tinh tế
            và sự phục vụ chu đáo hoà quyện trong từng bữa tối.
          </p>

          <div className="hero-live-status">
            <span className={`hero-live-dot ${isOpen ? 'open' : ''}`}></span>
            <span>
              {isOpen ? 'Đang mở cửa' : 'Ngoài giờ phục vụ'} · Hiện còn <strong>{free}/{tables.length}</strong> bàn trống
            </span>
          </div>

          <div className="hero-actions-figma">
            <button onClick={onBookClick} className="btn-reserve-figma">
              <span>ĐẶT BÀN NGAY</span>
              <ArrowRight size={15} />
            </button>
            <a href="#menu" className="btn-explore-menu">
              <span>Xem thực đơn</span>
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="hero-divider-figma"></div>

          <div className="hero-meta-grid">
            <div className="meta-col">
              <span className="meta-title">ĐỊA CHỈ</span>
              <span className="meta-detail">18 Tràng Tiền, Hoàn Kiếm, Hà Nội</span>
            </div>
            <div className="meta-col">
              <span className="meta-title">GIỜ MỞ CỬA</span>
              <span className="meta-detail">Trưa 11:00–14:00 · Tối 17:00–23:00</span>
            </div>
          </div>
        </div>

        <div className="hero-right-collage">
          <div className="collage-card collage-tall">
            <img src="/assets/hero_ambience.jpg" alt="Phòng ăn chính" className="collage-img" />
            <div className="tall-card-overlay">
              <span className="overlay-subtitle">KHÔNG GIAN CỦA CHÚNG TÔI</span>
              <div className="overlay-divider"></div>
              <h3 className="overlay-title">Ấm cúng. Thanh lịch. Thong thả.</h3>
            </div>
          </div>

          <div className="collage-stack">
            <div className="collage-card collage-top">
              <img src="/assets/plated_seabass.jpg" alt="Món cá chẽm" className="collage-img" />
            </div>
            <div className="collage-card collage-bottom">
              <img src="/assets/vip_dining.jpg" alt="Phòng VIP" className="collage-img" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
