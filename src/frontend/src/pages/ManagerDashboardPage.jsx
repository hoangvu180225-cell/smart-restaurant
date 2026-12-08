import React, { useState, useEffect } from 'react';
import { BarChart3, LayoutGrid, Bell, Maximize2, Users, UtensilsCrossed, Settings2 } from 'lucide-react';
import OverviewView from '../components/manager/OverviewView';
import FloorPlanView from '../components/manager/FloorPlanView';
import TableConfigView from '../components/manager/TableConfigView';
import StaffAccountsView from '../components/manager/StaffAccountsView';
import MenuConfigView from '../components/manager/MenuConfigView';

// 5 màn hình của phân hệ Quản lý; ?view=floor|staff|menu|tables mở thẳng màn tương ứng
const SCREENS = [
  { key: 'OVERVIEW', param: 'overview', label: 'Tổng quan', title: 'Dashboard Tổng Quan Ca Trực', crumb: 'Dashboard tổng quan', icon: BarChart3 },
  { key: 'FLOOR_MAP', param: 'floor', label: 'Sơ đồ bàn', title: 'Sơ Đồ Mặt Bằng 2D', crumb: 'Sơ đồ mặt bằng', icon: LayoutGrid },
  { key: 'TABLES', param: 'tables', label: 'Cấu hình bàn', title: 'Cấu Hình Bàn & Ghép Bàn', crumb: 'Cấu hình bàn', icon: Settings2 },
  { key: 'MENU', param: 'menu', label: 'Thực đơn', title: 'Cấu Hình Thực Đơn', crumb: 'Cấu hình thực đơn', icon: UtensilsCrossed },
  { key: 'STAFF', param: 'staff', label: 'Nhân viên', title: 'Quản Lý Tài Khoản Nhân Viên', crumb: 'Tài khoản nhân viên', icon: Users },
];

export default function ManagerDashboardPage() {

  const [activeScreen, setActiveScreen] = useState(() => {
    const view = new URLSearchParams(window.location.search).get('view');
    return (SCREENS.find(sc => sc.param === view) || SCREENS[0]).key;
  });
  const screenMeta = SCREENS.find(sc => sc.key === activeScreen);
  const now = new Date();
  const shiftLabel = `${now.getHours() < 16 ? 'Ca Sáng' : 'Ca Tối'} — ${now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}`;

  // Time state
  const [timeString, setTimeString] = useState(() => new Date().toLocaleTimeString('vi-VN'));
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString('vi-VN'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);


  return (
    <div className="figma-dash-root">
      {/* Thanh tiêu đề chung cho các màn quản lý */}
      <header className="figma-dash-header">
        <div className="header-breadcrumbs-col">
          <h1 className="header-page-title">
            {screenMeta.title}
          </h1>
          <div className="breadcrumbs-row">
            <span>Vận hành phòng bàn</span>
            <span className="bc-sep">&gt;</span>
            <span className="bc-current">
              {screenMeta.crumb}
            </span>
          </div>
        </div>

        {/* Chuyển giữa các màn quản lý */}
        <div className="figma-screen-switcher">
          {SCREENS.map(sc => {
            const Icon = sc.icon;
            return (
              <button
                key={sc.key}
                className={`btn-screen-toggle ${activeScreen === sc.key ? 'active' : ''}`}
                onClick={() => setActiveScreen(sc.key)}
              >
                <Icon size={15} />
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ca Trực & Clock Badge */}
        <div className="header-shift-col">
          <div className="shift-badge-box">
            <span className="live-dot-green"></span>
            <span className="shift-text">{shiftLabel}</span>
            <span className="shift-divider">|</span>
            <span className="shift-clock">{timeString}</span>
          </div>

          <div className="header-actions-icons">
            <button className="icon-btn-header" title="Thông báo">
              <Bell size={18} />
              <span className="notif-badge-dot"></span>
            </button>
            <button className="icon-btn-header" title="Toàn màn hình">
              <Maximize2 size={18} />
            </button>
          </div>
        </div>
      </header>

      {activeScreen === 'OVERVIEW' && <OverviewView onOpenScreen={setActiveScreen} />}
      {activeScreen === 'FLOOR_MAP' && <FloorPlanView onOpenConfig={() => setActiveScreen('TABLES')} />}
      {activeScreen === 'TABLES' && <TableConfigView />}
      {activeScreen === 'MENU' && <MenuConfigView />}
      {activeScreen === 'STAFF' && <StaffAccountsView />}
    </div>
  );
}
