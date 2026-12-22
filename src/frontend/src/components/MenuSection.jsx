import React, { useState } from 'react';
import { ArrowUpRight, Utensils, Wine, Soup, Info } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

// Chi tiết các món trong set (bổ sung cho dữ liệu menu ở context)
const SET_COURSES = {
  m1: [
    'Khai vị: Gỏi bưởi tôm hồ Tây sốt lá chúc',
    'Món nhẹ: Súp nấm tràm Phú Quốc & sò điệp áp chảo',
    'Món chính: Cá chẽm sốt khế rừng, cơm gạo lúa nương',
    'Tráng miệng: Chè hạt sen long nhãn Phố Hiến',
  ],
  m2: [
    'Khai vị: Chả tôm bao sả nướng chấm mắm ruốc',
    'Món nhẹ: Súp cua biển gạch son & măng tươi Sa Pa',
    'Món chính: Bò Wagyu nướng than hoa sốt tiêu lốt',
    'Tráng miệng: Kem dừa sáp Trà Vinh nướng đường nâu',
  ],
  m3: [
    'Khai vị: Gỏi mực nhảy Cửa Lò sốt chanh leo',
    'Món nhẹ: Bào ngư sốt thảo mộc cổ truyền',
    'Món chính: Tôm hùm bông đút lò muối lá chanh',
    'Tráng miệng: Flan cốt dừa nướng than & trà hoa lài',
  ],
};

const TABS = [
  { id: 'set', label: 'Set Menu', icon: Utensils, categories: ['Set Menu Trứ Danh'] },
  { id: 'alacarte', label: 'Gọi món', icon: Soup, categories: ['Món Khai Vị', 'Món Chính Đương Đại'] },
  { id: 'drinks', label: 'Rượu vang & Đồ uống', icon: Wine, categories: ['Hầm Rượu Vang & Đồ Uống'] },
];

const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';
const shortName = (name) => name.split(' (')[0];

export default function MenuSection({ onSelectMenuToBook }) {
  const { menu, websiteConfig } = useRestaurant();
  const [activeTab, setActiveTab] = useState('set');
  const showPrices = websiteConfig?.showMenuPrices !== false;
  const tab = TABS.find(t => t.id === activeTab);
  const items = menu.filter(m => tab.categories.includes(m.category));

  return (
    <section className="menu-editorial-section" id="menu">
      <div className="menu-transition-banner">
        <div className="transition-content">
          <span className="banner-small-title">Trải nghiệm ẩm thực</span>
          <h2 className="banner-title">Thực Đơn Đương Đại</h2>
          <p className="banner-sub">SET MENU · GỌI MÓN · HẦM RƯỢU VANG</p>

          <div className="banner-actions">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)} className={`btn-menu-tab ${activeTab === id ? 'active' : ''}`}>
                <Icon size={15} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="menu-main-container">
        <div className="editorial-header">
          <div className="section-label center">
            <span className="accent-line"></span>
            <span className="label-text">{activeTab === 'set' ? 'Lựa chọn đặc trưng' : 'Cập nhật theo bếp hôm nay'}</span>
            <span className="accent-line"></span>
          </div>
          <h3 className="editorial-title">{tab.label.toUpperCase()}</h3>
        </div>

        {activeTab === 'set' ? (
          <div className="editorial-grid">
            <div className="line-vertical-center"></div>
            {items.map((item, index) => (
              <div key={item.id} className={`menu-item-block ${item.isOutOfStock ? 'is-soldout' : ''}`}>
                <div className="menu-item-frame">
                  <img src={item.image} alt={item.name} className="menu-item-img" />
                  <span className="menu-item-tag">{item.isOutOfStock ? 'Tạm hết' : item.tag || `Set ${index + 1}`}</span>
                </div>
                <div className="menu-item-content">
                  <div className="menu-item-header">
                    <h4 className="menu-item-title">{shortName(item.name).toUpperCase()}</h4>
                      {showPrices && <div className="menu-item-price">{fmt(item.price)} / khách</div>}
                  </div>
                  <p className="menu-item-desc">{item.description}</p>
                  {SET_COURSES[item.id] && (
                    <div className="menu-courses-list">
                      {SET_COURSES[item.id].map((dish, i) => (
                        <div key={i} className="course-line">
                          <span className="bullet">✦</span>
                          <span>{dish}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="menu-item-footer">
                    <button
                      disabled={item.isOutOfStock}
                      onClick={() => onSelectMenuToBook && onSelectMenuToBook(shortName(item.name))}
                      className="btn-select-menu"
                    >
                      <span>{item.isOutOfStock ? 'Tạm hết hôm nay' : 'Đặt bàn với set này'}</span>
                      {!item.isOutOfStock && <ArrowUpRight size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="menu-card-grid">
            {items.map(item => (
              <article key={item.id} className={`menu-card ${item.isOutOfStock ? 'is-soldout' : ''}`}>
                <div className="menu-card-img">
                  <img src={item.image} alt={item.name} />
                  {(item.isOutOfStock || item.tag) && (
                    <span className={`menu-card-tag ${item.isOutOfStock ? 'soldout' : ''}`}>{item.isOutOfStock ? 'Tạm hết' : item.tag}</span>
                  )}
                </div>
                <div className="menu-card-body">
                  <span className="menu-card-cat">{item.category}</span>
                  <h4 className="menu-card-name">{item.name}</h4>
                  <p className="menu-card-desc">{item.description}</p>
                    {showPrices && <div className="menu-card-price">{fmt(item.price)}</div>}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="menu-policy-note">
          <div className="policy-box">
            <Info size={16} className="policy-icon" />
            <p>
              Giá chưa bao gồm 5% phí phục vụ và VAT. Giá set menu không áp dụng vào ngày lễ, Tết.
              Nguyên liệu được nhập theo mùa và chế biến trong ngày; vui lòng báo trước nếu quý khách dị ứng thực phẩm.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
