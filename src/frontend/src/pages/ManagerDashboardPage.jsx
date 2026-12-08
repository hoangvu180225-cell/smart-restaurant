import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, LayoutGrid, Bell, Clock, Maximize2, Users, UtensilsCrossed, Settings2, CalendarClock, Contact } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import OverviewView from '../components/manager/OverviewView';
import FloorPlanView from '../components/manager/FloorPlanView';
import TableConfigView from '../components/manager/TableConfigView';
import StaffAccountsView from '../components/manager/StaffAccountsView';
import MenuConfigView from '../components/manager/MenuConfigView';
import ReservationsView from '../components/manager/ReservationsView';
import CustomersView from '../components/manager/CustomersView';

// Các màn của phân hệ Quản lý; ?view=overview|reservations|customers|floor|tables|menu|staff mở thẳng màn tương ứng
const SCREENS = [
  { key: 'OVERVIEW', param: 'overview', label: 'Tổng quan', title: 'Dashboard Tổng Quan Ca Trực', crumb: 'Dashboard tổng quan', icon: BarChart3 },
  { key: 'RESERVATIONS', param: 'reservations', label: 'Đặt bàn', title: 'Quản Lý Đặt Bàn', crumb: 'Đặt bàn', icon: CalendarClock },
  { key: 'CUSTOMERS', param: 'customers', label: 'Khách hàng', title: 'Quản Lý Khách Hàng & Hội Viên', crumb: 'Khách hàng', icon: Contact },
  { key: 'FLOOR_MAP', param: 'floor', label: 'Sơ đồ bàn', title: 'Sơ Đồ Mặt Bằng 2D', crumb: 'Sơ đồ mặt bằng', icon: LayoutGrid },
  { key: 'TABLES', param: 'tables', label: 'Cấu hình bàn', title: 'Cấu Hình Bàn & Ghép Bàn', crumb: 'Cấu hình bàn', icon: Settings2 },
  { key: 'MENU', param: 'menu', label: 'Thực đơn', title: 'Cấu Hình Thực Đơn', crumb: 'Cấu hình thực đơn', icon: UtensilsCrossed },
  { key: 'STAFF', param: 'staff', label: 'Nhân viên', title: 'Quản Lý Tài Khoản Nhân Viên', crumb: 'Tài khoản nhân viên', icon: Users },
];

export default function ManagerDashboardPage() {
  const { reservations } = useRestaurant();
  const [activeScreen, setActiveScreen] = useState(() => {
    const view = new URLSearchParams(window.location.search).get('view');
    return (SCREENS.find(sc => sc.param === view) || SCREENS[0]).key;
  });
  const screenMeta = SCREENS.find(sc => sc.key === activeScreen);
  const pendingRes = reservations.filter(r => r.status === 'PENDING').length;

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="figma-dash-root dash-with-sidebar">
      {/* Thanh điều hướng bên trái */}
      <aside className="dash-sidebar">
        <Link to="/" className="dash-brand">
          <span className="kv-brand-mark">S</span>
          <div>
            <strong>SmartRestaurant</strong>
            <span>Quản lý</span>
          </div>
        </Link>
        <nav className="dash-nav">
          {SCREENS.map(sc => {
            const Icon = sc.icon;
            return (
              <button
                key={sc.key}
                className={`dash-nav-item ${activeScreen === sc.key ? 'active' : ''}`}
                onClick={() => setActiveScreen(sc.key)}
              >
                <Icon size={18} />
                <span>{sc.label}</span>
                {sc.key === 'RESERVATIONS' && pendingRes > 0 && <em className="dash-nav-badge">{pendingRes}</em>}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="dash-main">
        <header className="figma-dash-header">
          <div className="header-breadcrumbs-col">
            <h1 className="header-page-title">{screenMeta.title}</h1>
            <div className="breadcrumbs-row">
              <span>Vận hành phòng bàn</span>
              <span className="bc-sep">&gt;</span>
              <span className="bc-current">{screenMeta.crumb}</span>
            </div>
          </div>

          <div className="header-shift-col">
            <div className="dash-clock" title={now.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}>
              <Clock size={16} />
              <span className="dash-clock-time">{pad(now.getHours())}:{pad(now.getMinutes())}</span>
              <span className="dash-clock-sec">{pad(now.getSeconds())}</span>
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
        {activeScreen === 'RESERVATIONS' && <ReservationsView />}
        {activeScreen === 'CUSTOMERS' && <CustomersView />}
        {activeScreen === 'FLOOR_MAP' && <FloorPlanView onOpenConfig={() => setActiveScreen('TABLES')} />}
        {activeScreen === 'TABLES' && <TableConfigView />}
        {activeScreen === 'MENU' && <MenuConfigView />}
        {activeScreen === 'STAFF' && <StaffAccountsView />}
      </div>
    </div>
  );
}
