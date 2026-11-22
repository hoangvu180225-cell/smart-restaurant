import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Utensils, QrCode, MonitorPlay, BarChart3, BellRing, Sparkles } from 'lucide-react';
import { useRestaurant } from '../../context/RestaurantContext';

export default function RoleSwitcher() {
  const { orders, serviceCalls, tables, activeTableId, setActiveTableId } = useRestaurant();
  const location = useLocation();

  // Đếm số món đang chờ bếp (KDS pending/cooking)
  const pendingKdsItems = orders.reduce((sum, ord) => {
    return sum + ord.items.filter(i => i.status === 'PENDING' || i.status === 'COOKING').length;
  }, 0);

  // Đếm chuông gọi phục vụ chưa xử lý
  const pendingServiceCalls = serviceCalls.filter(s => s.status === 'PENDING').length;

  return (
    <div className="role-switcher-bar">
      <div className="role-switcher-container">
        <div className="role-switcher-brand">
          <span className="brand-dot-live"></span>
          <span className="brand-mode-title">SmartRestaurant <strong>Simulation Matrix</strong></span>
        </div>

        <nav className="role-nav-tabs">
          <NavLink 
            to="/" 
            end
            className={({ isActive }) => `role-tab ${isActive ? 'active' : ''}`}
          >
            <Utensils size={15} />
            <span>1. Khách Hàng (Homepage)</span>
          </NavLink>

          <NavLink 
            to={`/order?table=${activeTableId}`} 
            className={({ isActive }) => `role-tab ${isActive || location.pathname.startsWith('/order') ? 'active' : ''}`}
          >
            <QrCode size={15} />
            <span>2. Quét QR Gọi Món</span>
            <span className="tab-pill-table">{activeTableId}</span>
          </NavLink>

          <NavLink 
            to="/kds" 
            className={({ isActive }) => `role-tab ${isActive ? 'active' : ''}`}
          >
            <MonitorPlay size={15} />
            <span>3. Trạm Bếp KDS</span>
            {pendingKdsItems > 0 && (
              <span className="tab-badge-kds">{pendingKdsItems}</span>
            )}
          </NavLink>

          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => `role-tab ${isActive ? 'active' : ''}`}
          >
            <BarChart3 size={15} />
            <span>4. Quản Lý (Dashboard 2D)</span>
            {pendingServiceCalls > 0 && (
              <span className="tab-badge-alert" title={`${pendingServiceCalls} chuông gọi phục vụ`}>
                <BellRing size={11} /> {pendingServiceCalls}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Dropdown nhanh đổi bàn khi đang test chế độ QR */}
        {location.pathname.startsWith('/order') && (
          <div className="quick-table-select">
            <span className="select-label">Đổi bàn:</span>
            <select 
              value={activeTableId} 
              onChange={(e) => setActiveTableId(e.target.value)}
              className="table-select-dropdown"
            >
              {tables.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.status})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
