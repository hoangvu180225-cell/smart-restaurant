import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RestaurantProvider } from './context/RestaurantContext';
import RoleSwitcher from './components/common/RoleSwitcher';
import HomePage from './pages/HomePage';
import ScanToOrderPage from './pages/ScanToOrderPage';
import KitchenKdsPage from './pages/KitchenKdsPage';
import ManagerDashboardPage from './pages/ManagerDashboardPage';

export default function App() {
  return (
    <RestaurantProvider>
      <BrowserRouter>
        <div className="smart-restaurant-app-root">
          {/* Simulation Matrix Role Switcher - Dễ dàng chuyển vai trò trong demo */}
          <RoleSwitcher />

          {/* Tuyến đường phân hệ */}
          <Routes>
            {/* 1. Cổng khách hàng & Đặt bàn */}
            <Route path="/" element={<HomePage />} />

            {/* 2. Web App Gọi Món Quét QR Tại Bàn */}
            <Route path="/order" element={<ScanToOrderPage />} />
            <Route path="/order/:tableId" element={<ScanToOrderPage />} />

            {/* 3. Màn hình trạm bếp 1-chạm KDS */}
            <Route path="/kds" element={<KitchenKdsPage />} />

            {/* 4. Dashboard Quản Lý Điều Hành & Sơ Đồ Bàn 2D */}
            <Route path="/dashboard" element={<ManagerDashboardPage />} />
            <Route path="/admin" element={<Navigate to="/dashboard" replace />} />

            {/* Mặc định điều hướng về Homepage */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </RestaurantProvider>
  );
}
