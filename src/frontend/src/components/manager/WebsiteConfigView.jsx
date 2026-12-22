import React, { useState, useEffect } from 'react';
import { Globe, Save, RotateCcw, CalendarClock, Eye, ShieldCheck, Megaphone } from 'lucide-react';
import { useRestaurant, INITIAL_WEBSITE_CONFIG } from '../../context/RestaurantContext';
import { getAuthToken } from '../../services/apiClient';

export default function WebsiteConfigView() {
  const { websiteConfig, updateWebsiteConfig } = useRestaurant();
  const [draft, setDraft] = useState(websiteConfig);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    setDraft(websiteConfig);
  }, [websiteConfig]);

  const toggle = (key) => setDraft(d => ({ ...d, [key]: !d[key] }));

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await updateWebsiteConfig({
      ...draft,
      depositMinGuests: Math.max(1, Number(draft.depositMinGuests) || 6),
      depositAmount: Math.max(0, Number(draft.depositAmount) || 0),
    });
    if (res?.error) {
      setNotice({ type: 'error', text: res.error });
    } else if (!getAuthToken()) {
      setNotice({ type: 'ok', text: 'Đã áp dụng trên trình duyệt (đăng nhập Admin để lưu cố định vào Database)' });
    } else {
      setNotice({ type: 'ok', text: 'Đã lưu cấu hình Website vào PostgreSQL & đồng bộ ra Trang chủ (/)' });
    }
    setTimeout(() => setNotice(null), 3500);
  };

  const handleReset = async () => {
    setDraft(INITIAL_WEBSITE_CONFIG);
    await updateWebsiteConfig(INITIAL_WEBSITE_CONFIG);
    setNotice({ type: 'ok', text: 'Đã khôi phục cấu hình mặc định' });
    setTimeout(() => setNotice(null), 2500);
  };

  return (
    <main className="mg-content mg-single">
      <form className="mg-card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="mg-card-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
              <Globe size={18} /> Cấu Hình Website Khách Hàng
            </h2>
          </div>
          <div className="mg-head-actions">
            <button type="button" className="mg-btn-ghost small" onClick={handleReset}>
              <RotateCcw size={14} /> Mặc định
            </button>
            <button type="submit" className="mg-btn-dark small">
              <Save size={14} /> Lưu cấu hình
            </button>
          </div>
        </div>

        {notice && <div className={`mg-toast ${notice.type}`}>{notice.text}</div>}
        {!getAuthToken() && (
          <div className="mg-toast error">
            Bạn đang mở trang quản trị khi chưa đăng nhập Admin. Cấu hình vẫn áp dụng trên trình duyệt này, nhưng hãy đăng nhập <strong>admin</strong> ở Trang chủ để lưu cố định vào PostgreSQL.
          </div>
        )}

        <div className="mg-fm-grid" style={{ gap: 16 }}>
          {/* 1. Cấu hình Đặt bàn & Sơ đồ bàn */}
          <section className="mg-card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 0, fontSize: 15 }}>
              <CalendarClock size={16} /> Đặt bàn &amp; Chọn bàn trên Website
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <span style={{ flex: 1 }}>Mở nhận đặt bàn trực tuyến</span>
                <button type="button" className={`mg-switch ${draft.allowOnlineBooking ? 'on' : ''}`} style={{ flexShrink: 0, minWidth: 132 }} onClick={() => toggle('allowOnlineBooking')}>
                  <i /><span style={{ textAlign: 'left' }}>{draft.allowOnlineBooking ? 'Đang mở' : 'Tạm đóng'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <span style={{ flex: 1 }}>Hiển thị sơ đồ mặt bằng trên Trang chủ</span>
                <button type="button" className={`mg-switch ${draft.showFloorMapOnHome ? 'on' : ''}`} style={{ flexShrink: 0, minWidth: 132 }} onClick={() => toggle('showFloorMapOnHome')}>
                  <i /><span style={{ textAlign: 'left' }}>{draft.showFloorMapOnHome ? 'Đang hiện' : 'Đang ẩn'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <span style={{ flex: 1 }}>Cho khách thấy trạng thái bàn (Trống / Đã đặt / Đang ăn)</span>
                <button type="button" className={`mg-switch ${draft.showTableStatusToGuest ? 'on' : ''}`} style={{ flexShrink: 0, minWidth: 132 }} onClick={() => toggle('showTableStatusToGuest')}>
                  <i /><span style={{ textAlign: 'left' }}>{draft.showTableStatusToGuest ? 'Hiện trạng thái' : 'Ẩn (màu trắng)'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <span style={{ flex: 1 }}>Cho khách bấm chọn bàn cụ thể trên sơ đồ</span>
                <button type="button" className={`mg-switch ${draft.allowPickTableOnMap ? 'on' : ''}`} style={{ flexShrink: 0, minWidth: 132 }} onClick={() => toggle('allowPickTableOnMap')}>
                  <i /><span style={{ textAlign: 'left' }}>{draft.allowPickTableOnMap ? 'Cho chọn bàn' : 'Chỉ ghi chú'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* 2. Chính sách cọc & Hiển thị */}
          <section className="mg-card" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 0, fontSize: 15 }}>
              <ShieldCheck size={16} /> Chính sách cọc &amp; Hiển thị Website
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <span style={{ flex: 1 }}>Yêu cầu cọc cho đoàn đông / Phòng VIP</span>
                <button type="button" className={`mg-switch ${draft.requireDepositForVipAndGroup ? 'on' : ''}`} style={{ flexShrink: 0, minWidth: 132 }} onClick={() => toggle('requireDepositForVipAndGroup')}>
                  <i /><span style={{ textAlign: 'left' }}>{draft.requireDepositForVipAndGroup ? 'Có áp dụng' : 'Miễn cọc'}</span>
                </button>
              </div>

              <div className="mg-fm-grid">
                <div className="mg-fm-field">
                  <label>Số khách tối thiểu phải cọc</label>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={draft.depositMinGuests}
                    onChange={e => setDraft(d => ({ ...d, depositMinGuests: e.target.value }))}
                    disabled={!draft.requireDepositForVipAndGroup}
                  />
                </div>
                <div className="mg-fm-field">
                  <label>Số tiền cọc (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={draft.depositAmount}
                    onChange={e => setDraft(d => ({ ...d, depositAmount: e.target.value }))}
                    disabled={!draft.requireDepositForVipAndGroup}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6 }}><Eye size={14} /> Hiện giá món ăn trên Trang chủ</span>
                <button type="button" className={`mg-switch ${draft.showMenuPrices ? 'on' : ''}`} style={{ flexShrink: 0, minWidth: 132 }} onClick={() => toggle('showMenuPrices')}>
                  <i /><span style={{ textAlign: 'left' }}>{draft.showMenuPrices ? 'Đang hiện' : 'Đang ẩn'}</span>
                </button>
              </div>

              <div className="mg-fm-field">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Megaphone size={14} /> Thông báo nổi bật tại mục Đặt bàn</label>
                <input
                  placeholder="VD: Giảm 10% cho nhóm đặt bàn trước 18:00..."
                  value={draft.announcementBanner || ''}
                  onChange={e => setDraft(d => ({ ...d, announcementBanner: e.target.value }))}
                />
              </div>
            </div>
          </section>
        </div>
      </form>
    </main>
  );
}

