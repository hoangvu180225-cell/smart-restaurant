import React from 'react';
import { Sparkles, Users, ShieldCheck, ArrowRight } from 'lucide-react';
import { useRestaurant, AREAS } from '../context/RestaurantContext';

// Nội dung giới thiệu cho từng khu vực (khoá theo tên khu vực trong AREAS)
const SPACE_INFO = {
  'Sảnh Hoàng Gia': {
    sub: 'Đại sảnh ẩm thực đương đại',
    desc: 'Không gian mở thanh lịch với trần cao đón sáng tự nhiên, ánh đèn vàng ấm và nhạc thính phòng nhẹ nhàng.',
    image: '/assets/hero_ambience.jpg',
    features: ['Bố trí linh hoạt', 'Gần quầy bar & bếp mở', 'Hợp gặp gỡ bạn bè'],
  },
  'Sân Vườn Ngoài Trời': {
    sub: 'Sân vườn ngoài trời lãng mạn',
    desc: 'Gió mát và cây xanh bao quanh, hoàn hảo cho buổi tối hẹn hò hoặc bữa cơm gia đình cuối tuần.',
    image: '/assets/rice_terrace_hero.jpg',
    features: ['Không gian mở', 'Hồ cảnh quan & hoa tươi', 'Thư thái, yên tĩnh'],
  },
  'Phòng VIP Royal': {
    sub: 'Phòng tiệc riêng biệt lập',
    desc: 'Phòng cách âm với tủ rượu riêng, bàn tiệc gỗ nguyên khối và nhân viên phục vụ riêng suốt buổi tiệc.',
    image: '/assets/vip_dining.jpg',
    features: ['Cách âm riêng', 'Phục vụ riêng', 'Thực đơn theo yêu cầu'],
  },
};

export default function DiningSpaces({ onSelectSpace }) {
  const { tables } = useRestaurant();

  return (
    <section className="dining-spaces-section" id="spaces">
      <div className="spaces-container">
        <div className="spaces-header">
          <div className="section-label center">
            <span className="accent-line"></span>
            <span className="label-text">KHÔNG GIAN & PHÒNG RIÊNG</span>
            <span className="accent-line"></span>
          </div>
          <h2 className="spaces-title">Không Gian Thưởng Tiệc Đương Đại</h2>
          <p className="spaces-subtitle">Bữa tối thân mật, buổi tối ngoài trời hay một bữa tiệc của riêng bạn.</p>
        </div>

        <div className="spaces-grid">
          {AREAS.map((area) => {
            const info = SPACE_INFO[area] || {};
            const inArea = tables.filter(t => t.area === area);
            const seats = inArea.reduce((s, t) => s + t.capacity, 0);
            const free = inArea.filter(t => t.status === 'AVAILABLE').length;
            const sizes = [...new Set(inArea.map(t => t.capacity))].sort((a, b) => a - b);
            return (
              <div key={area} className="space-card">
                <div className="space-img-wrapper">
                  <img src={info.image} alt={area} className="space-img" />
                  <div className="space-capacity-tag">
                    <Users size={13} />
                    <span>{inArea.length} bàn · {seats} chỗ · bàn {sizes.join('–')} người</span>
                  </div>
                </div>

                <div className="space-body">
                  <span className="space-sub">{info.sub}</span>
                  <h3 className="space-name">{area}</h3>
                  <p className="space-desc">{info.desc}</p>

                  <div className="space-features">
                    {(info.features || []).map((feat) => (
                      <span key={feat} className="feat-chip">
                        <ShieldCheck size={12} color="#A38348" />
                        <span>{feat}</span>
                      </span>
                    ))}
                  </div>

                  <div className="space-card-action">
                    <span className={`space-free ${free ? '' : 'none'}`}>
                      {free ? `Còn ${free} bàn trống` : 'Đã kín bàn'}
                    </span>
                    <button onClick={() => onSelectSpace && onSelectSpace(area)} className="btn-select-space">
                      <span>Xem bàn trống</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="private-enquiry-banner">
          <Sparkles size={20} color="#A38348" className="sparkle-icon" />
          <p className="enquiry-text">
            Quý khách chuẩn bị tiệc kỷ niệm hay sự kiện riêng?{' '}
            <a href="#dat-ban" className="enquiry-link">Đặt Phòng VIP Royal ngay &gt;</a>
          </p>
        </div>
      </div>
    </section>
  );
}
