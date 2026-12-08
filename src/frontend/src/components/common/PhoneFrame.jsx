import React from 'react';
import { Signal, Wifi, BatteryFull } from 'lucide-react';

/**
 * Khung điện thoại dùng chung cho các Web App di động (Khách quét QR, App Nhân viên).
 * - Màn hình rộng: hiển thị như một chiếc điện thoại 390×844 ở giữa trang.
 * - Màn hình hẹp (điện thoại thật): bỏ viền, app chiếm toàn màn hình.
 * `transform` trên .phone-screen giữ các phần tử position: fixed (giỏ hàng, modal) nằm trong khung.
 */
export default function PhoneFrame({ children, statusBarTone = 'dark', screenBg = '#FFFFFF', label }) {
  return (
    <div className="phone-stage">
      <div className="phone-device">
        <div className="phone-screen" style={{ background: screenBg }}>
          <div className={`phone-status-bar tone-${statusBarTone}`}>
            <span className="phone-time">9:41</span>
            <span className="phone-island" />
            <span className="phone-status-icons">
              <Signal size={15} strokeWidth={2.5} />
              <Wifi size={15} strokeWidth={2.5} />
              <BatteryFull size={20} strokeWidth={2} />
            </span>
          </div>
          <div className="phone-content">{children}</div>
          <span className="phone-home-indicator" />
        </div>
      </div>
      {label && <p className="phone-stage-label">{label}</p>}
    </div>
  );
}
