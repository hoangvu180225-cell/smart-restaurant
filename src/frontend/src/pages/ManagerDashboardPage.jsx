import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  LayoutGrid, 
  Bell, 
  Maximize2, 
  Clock, 
  Check, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ChevronRight, 
  Calendar, 
  Compass, 
  RotateCw, 
  ExternalLink,
  Flame,
  Award,
  Plus,
  Minus
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export default function ManagerDashboardPage() {
  const { cleanTable } = useRestaurant();

  // Tab switch between 2 Figma screens:
  // 'OVERVIEW' -> Node 3:2880 (Dashboard Tổng Quan Ca Trực)
  // 'FLOOR_MAP' -> Node 3:3259 (Sơ Đồ Mặt Bằng 2D)
  const [activeScreen, setActiveScreen] = useState('OVERVIEW');

  // Overview states
  const [revenuePeriod, setRevenuePeriod] = useState('Ngày');

  // Floor Map states
  const [selectedArea, setSelectedArea] = useState('SẢNH_CHÍNH');
  const [selectedTableId, setSelectedTableId] = useState('T1-Bàn 1');
  const [zoomLevel, setZoomLevel] = useState(1);

  // Time state
  const [timeString, setTimeString] = useState('18:45:32');
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString('vi-VN'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Floor map interactive tables (matching Figma Node 3:3259)
  const [floorTables, setFloorTables] = useState([
    {
      id: 'T1-Bàn 1',
      name: 'T1-Bàn 1',
      capacity: '4P',
      shape: 'rect',
      chairs: 4,
      status: 'OCCUPIED', // Đang ăn
      statusText: 'Đang ăn',
      statusColor: 'blue',
      amount: '2.450.000 đ',
      guests: 4,
      duration: '40 phút',
      billCode: '#HD-1038',
      billItems: [
        { name: 'Wagyu A5', qty: 1, price: '1.650.000' },
        { name: 'Salad vườn mùa', qty: 1, price: '320.000' },
        { name: 'Rượu vang ly', qty: 2, price: '480.000' }
      ]
    },
    {
      id: 'T1-Bàn 2',
      name: 'T1-Bàn 2',
      capacity: '4P',
      shape: 'circle',
      chairs: 4,
      status: 'RESERVED', // Đã cọc
      statusText: 'Đã cọc 200K',
      subText: 'Đến lúc 20:00',
      statusColor: 'yellow',
      amount: 'Cọc 200.000 đ',
      guests: 4,
      duration: 'Hẹn 20:00',
      billCode: '#BK-8841',
      billItems: [
        { name: 'Set Menu Đặt Trước (4 người)', qty: 4, price: '3.160.000' }
      ]
    },
    {
      id: 'T1-Bàn 3',
      name: 'T1-Bàn 3',
      capacity: '6P',
      shape: 'rect',
      chairs: 6,
      status: 'OCCUPIED', // Đang ăn
      statusText: 'Đang ăn',
      statusColor: 'blue',
      amount: '3.280.000 đ',
      guests: 6,
      duration: '55 phút',
      billCode: '#HD-1035',
      billItems: [
        { name: 'Giao Set Menu Bò Wagyu', qty: 3, price: '2.850.000' },
        { name: 'Trà Hoa Sen Cung Đình', qty: 3, price: '285.000' },
        { name: 'Bánh Mì Nướng Bơ Tỏi', qty: 2, price: '145.000' }
      ]
    },
    {
      id: 'T1-Bàn 4',
      name: 'T1-Bàn 4',
      capacity: '4P',
      shape: 'rect',
      chairs: 4,
      status: 'RESERVED', // Đã cọc
      statusText: 'Đã cọc 500K',
      subText: 'Đến lúc 19:15',
      statusColor: 'yellow',
      amount: 'Cọc 500.000 đ',
      guests: 4,
      duration: 'Hẹn 19:15',
      billCode: '#BK-9912',
      billItems: [
        { name: 'Thịnh Set Menu Tôm Hùm', qty: 2, price: '2.500.000' }
      ]
    },
    {
      id: 'T1-Bàn 5',
      name: 'T1-Bàn 5',
      capacity: '4P',
      shape: 'circle',
      chairs: 4,
      status: 'DIRTY', // Đang dọn
      statusText: 'Đang dọn',
      subText: 'Sẵn sàng sau 5 phút',
      statusColor: 'red',
      amount: '0 đ',
      guests: 0,
      duration: 'Vừa thanh toán',
      billCode: '#HD-1032',
      billItems: []
    }
  ]);

  const activeTable = floorTables.find(t => t.id === selectedTableId) || floorTables[0];

  const handleCleanTable = (tableId) => {
    setFloorTables(prev => prev.map(t => {
      if (t.id === tableId) {
        return {
          ...t,
          status: 'AVAILABLE',
          statusText: 'Trống',
          subText: 'Sẵn sàng đón khách',
          statusColor: 'green',
          amount: '0 đ',
          billItems: []
        };
      }
      return t;
    }));
    cleanTable(tableId);
  };

  return (
    <div className="figma-dash-root">
      {/* 1. Header Figma Workspace Bar (Chung cho cả 2 màn hình) */}
      <header className="figma-dash-header">
        <div className="header-breadcrumbs-col">
          <h1 className="header-page-title">
            {activeScreen === 'OVERVIEW' ? 'Dashboard Tổng Quan Ca Trực' : 'Sơ Đồ Mặt Bằng 2D'}
          </h1>
          <div className="breadcrumbs-row">
            <span>Vận hành phòng bàn</span>
            <span className="bc-sep">&gt;</span>
            <span className="bc-current">
              {activeScreen === 'OVERVIEW' ? 'Dashboard tổng quan' : 'Sơ đồ mặt bằng'}
            </span>
          </div>
        </div>

        {/* Tab chuyển đổi giữa 2 màn hình Figma */}
        <div className="figma-screen-switcher">
          <button 
            className={`btn-screen-toggle ${activeScreen === 'OVERVIEW' ? 'active' : ''}`}
            onClick={() => setActiveScreen('OVERVIEW')}
          >
            <BarChart3 size={15} />
            <span>Màn Hình 1: Dashboard Tổng Quan</span>
          </button>
          <button 
            className={`btn-screen-toggle ${activeScreen === 'FLOOR_MAP' ? 'active' : ''}`}
            onClick={() => setActiveScreen('FLOOR_MAP')}
          >
            <LayoutGrid size={15} />
            <span>Màn Hình 2: Sơ Đồ Mặt Bằng 2D</span>
          </button>
        </div>

        {/* Ca Trực & Clock Badge */}
        <div className="header-shift-col">
          <div className="shift-badge-box">
            <span className="live-dot-green"></span>
            <span className="shift-text">Ca Tối — Thứ Sáu, 30/10/2026</span>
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

      {/* =========================================================================
          MÀN HÌNH 1 (FIGMA NODE 3:2880): DASHBOARD TỔNG QUAN CA TRỰC
          ========================================================================= */}
      {activeScreen === 'OVERVIEW' && (
        <main className="figma-overview-content">
          {/* Greeting */}
          <div className="overview-greeting">
            <h2>Chào buổi tối, <em>Quản Lý.</em></h2>
          </div>

          {/* Row 1: Doanh Thu Bar Chart + 3 KPI Cards */}
          <div className="overview-row-1">
            {/* Big Revenue Chart Card */}
            <div className="figma-card revenue-chart-card">
              <div className="revenue-card-header">
                <span className="sub-tag-lbl">DOANH THU HÔM NAY</span>
                <div className="period-toggle-pills">
                  {['Ngày', 'Tuần', 'Tháng'].map(p => (
                    <button 
                      key={p} 
                      className={`pill-btn ${revenuePeriod === p ? 'active' : ''}`}
                      onClick={() => setRevenuePeriod(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="revenue-main-val">
                42.850.000 <u>đ</u>
              </div>

              {/* Bar Chart Bars */}
              <div className="hourly-bar-chart">
                {[
                  { time: '11h', val: '2.80M', height: 26, isPeak: false },
                  { time: '12h', val: '7.20M', height: 64, isPeak: true },
                  { time: '13h', val: '4.30M', height: 38, isPeak: false },
                  { time: '15h', val: '1.85M', height: 18, isPeak: false },
                  { time: '18h', val: '5.40M', height: 48, isPeak: false },
                  { time: '19h', val: '10.80M', height: 96, isPeak: true },
                  { time: '20h', val: '6.10M', height: 54, isPeak: false },
                  { time: '21h', val: '4.40M', height: 40, isPeak: false }
                ].map((col, idx) => (
                  <div key={idx} className="chart-col">
                    <span className={`bar-val-lbl ${col.isPeak ? 'peak-lbl' : ''}`}>{col.val}</span>
                    <div 
                      className={`bar-rect ${col.isPeak ? 'peak-bar' : ''}`} 
                      style={{ height: `${col.height}px` }}
                    ></div>
                    <span className="bar-time-lbl">{col.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 KPI Cards Right Stack */}
            <div className="overview-kpi-stack">
              {/* Card 1: Tổng công suất bàn */}
              <div className="figma-card kpi-box kpi-capacity">
                <div className="kpi-icon-pill icon-green">
                  <LayoutGrid size={20} />
                </div>
                <div className="kpi-info-col">
                  <span className="kpi-title-lbl">Tổng Công Suất Bàn</span>
                  <div className="kpi-number-row">
                    <strong>24 / 30</strong> <span>Bàn</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Tiền cọc đã thu */}
              <div className="figma-card kpi-box kpi-deposit">
                <div className="kpi-icon-pill icon-amber">
                  <Award size={20} />
                </div>
                <div className="kpi-info-col">
                  <div className="kpi-title-flex">
                    <span className="kpi-title-lbl">Tiền Cọc Đã Thu</span>
                    <span className="sub-reconciled">Đã đối soát</span>
                  </div>
                  <div className="kpi-number-row">
                    <strong>8.500.000 <u>đ</u></strong>
                  </div>
                </div>
              </div>

              {/* Card 3: Đơn chờ xếp bàn */}
              <div className="figma-card kpi-box kpi-pending">
                <div className="kpi-icon-pill icon-rose">
                  <AlertTriangle size={20} />
                </div>
                <div className="kpi-info-col">
                  <div className="kpi-title-flex">
                    <span className="kpi-title-lbl">Đơn Chờ Xếp Bàn</span>
                    <span className="sub-needs-action">● Cần xử lý</span>
                  </div>
                  <div className="kpi-number-row text-rose">
                    <strong>3</strong> <span className="pending-badge">PENDING</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Công Suất Bàn Các Phòng + Tỉ Lệ Doanh Thu Giữa Các Phòng */}
          <div className="overview-row-2">
            {/* Left Card: Progress Bars */}
            <div className="figma-card room-occupancy-card">
              <h3 className="card-section-title">Công Suất Bàn Các Phòng</h3>
              
              <div className="room-progress-list">
                <div className="room-row">
                  <div className="room-meta">
                    <span className="room-icon">🪑</span>
                    <span className="room-name">Sảnh Chính — Tầng 1</span>
                    <span className="room-stat">5/5 Bàn</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-bar bar-red" style={{ width: '100%' }}></div>
                  </div>
                  <span className="tag-status tag-full">ĐẦY</span>
                </div>

                <div className="room-row">
                  <div className="room-meta">
                    <span className="room-icon">🌿</span>
                    <span className="room-name">Sân Vườn Terrace — Tầng 2</span>
                    <span className="room-stat">3/4 Bàn</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-bar bar-blue" style={{ width: '75%' }}></div>
                  </div>
                  <span className="tag-status tag-avail">Còn chỗ</span>
                </div>

                <div className="room-row">
                  <div className="room-meta">
                    <span className="room-icon">👑</span>
                    <span className="room-name">Khu Phòng Tiệc VIP</span>
                    <span className="room-stat">1/2 Phòng</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-bar bar-amber" style={{ width: '50%' }}></div>
                  </div>
                  <span className="tag-status tag-avail">Còn chỗ</span>
                </div>
              </div>
            </div>

            {/* Right Card: Donut Distribution */}
            <div className="figma-card revenue-donut-card">
              <h3 className="card-section-title">Tỉ Lệ Doanh Thu Giữa Các Phòng</h3>
              
              <div className="donut-content-row">
                {/* Visual Donut representation */}
                <div className="donut-circle-wrap">
                  <svg viewBox="0 0 100 100" className="donut-svg">
                    <circle cx="50" cy="50" r="38" className="donut-bg" />
                    <circle cx="50" cy="50" r="38" className="donut-segment seg-main" strokeDasharray="125 240" strokeDashoffset="0" />
                    <circle cx="50" cy="50" r="38" className="donut-segment seg-garden" strokeDasharray="62 240" strokeDashoffset="-125" />
                    <circle cx="50" cy="50" r="38" className="donut-segment seg-vip" strokeDasharray="50 240" strokeDashoffset="-187" />
                  </svg>
                  <div className="donut-center-text">
                    <span className="donut-val">42.8M</span>
                    <span className="donut-lbl">TỔNG VND</span>
                  </div>
                </div>

                {/* Donut Legend */}
                <div className="donut-legend-col">
                  <div className="legend-row">
                    <span className="legend-dot dot-main"></span>
                    <span className="legend-name">Sảnh Chính</span>
                    <span className="legend-amount">22.65M</span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-dot dot-garden"></span>
                    <span className="legend-name">Sân Vườn</span>
                    <span className="legend-amount">11.20M</span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-dot dot-vip"></span>
                    <span className="legend-name">VIP</span>
                    <span className="legend-amount">9.00M</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Lượng Khách Khung Giờ + Ngày Trong Tuần */}
          <div className="overview-row-3">
            {/* Hourly guest volume */}
            <div className="figma-card guest-chart-card">
              <div className="guest-header">
                <h3 className="card-section-title">Lượng Khách Theo Khung Giờ</h3>
                <div className="chart-legend-top">
                  <span><span className="leg-dot leg-peak"></span>Cao điểm</span>
                  <span><span className="leg-dot leg-normal"></span>Thông thường</span>
                </div>
              </div>

              <div className="guest-bar-chart">
                {[
                  { time: '11h', val: 18, isPeak: false, h: 28 },
                  { time: '12h', val: 44, isPeak: true, h: 68 },
                  { time: '13h', val: 28, isPeak: false, h: 44 },
                  { time: '15h', val: 12, isPeak: false, h: 20 },
                  { time: '18h', val: 36, isPeak: false, h: 56 },
                  { time: '19h', val: 62, isPeak: true, h: 96 },
                  { time: '20h', val: 48, isPeak: false, h: 74 },
                  { time: '21h', val: 28, isPeak: false, h: 44 }
                ].map((item, idx) => (
                  <div key={idx} className="guest-col">
                    <span className="guest-val-txt">{item.val}</span>
                    <div 
                      className={`guest-bar ${item.isPeak ? 'peak-bar' : ''}`}
                      style={{ height: `${item.h}px` }}
                    ></div>
                    <span className="guest-lbl-txt">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly guest volume */}
            <div className="figma-card guest-chart-card">
              <div className="guest-header">
                <h3 className="card-section-title">Lượng Khách Theo Ngày Trong Tuần</h3>
                <div className="chart-legend-top">
                  <span><span className="leg-dot leg-peak"></span>Cao điểm</span>
                  <span><span className="leg-dot leg-normal"></span>Thông thường</span>
                </div>
              </div>

              <div className="guest-bar-chart">
                {[
                  { day: 'Thứ 2', val: 110, isPeak: false, h: 36 },
                  { day: 'Thứ 3', val: 132, isPeak: false, h: 44 },
                  { day: 'Thứ 4', val: 121, isPeak: false, h: 40 },
                  { day: 'Thứ 5', val: 168, isPeak: false, h: 54 },
                  { day: 'Thứ 6', val: 266, isPeak: true, h: 84 },
                  { day: 'Thứ 7', val: 310, isPeak: true, h: 98 },
                  { day: 'CN', val: 285, isPeak: true, h: 90 }
                ].map((item, idx) => (
                  <div key={idx} className="guest-col">
                    <span className="guest-val-txt">{item.val}</span>
                    <div 
                      className={`guest-bar ${item.isPeak ? 'peak-bar' : ''}`}
                      style={{ height: `${item.h}px` }}
                    ></div>
                    <span className="guest-lbl-txt">{item.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 4: Lịch Đặt Bàn Sắp Tới + BXH Món Bán Chạy */}
          <div className="overview-row-4">
            {/* Lịch đặt bàn sắp tới */}
            <div className="figma-card upcoming-reservations-card">
              <div className="reservations-header">
                <h3 className="card-section-title">Lịch Đặt Bàn Sắp Tới</h3>
                <a href="#all" className="link-see-all">Xem tất cả →</a>
              </div>

              <div className="reservations-list">
                {/* Ticket 1 */}
                <div className="res-ticket-card">
                  <div className="ticket-top">
                    <span className="res-time-badge">19:30</span>
                    <span className="res-tag-status">Sắp Đến</span>
                  </div>
                  <h4 className="res-customer-name">Anh Trần Vũ Hoàng</h4>
                  <div className="res-meta-line">
                    <span>👥 8 Guests</span>
                    <span>·</span>
                    <span>VIP Royal 1</span>
                  </div>
                  <div className="res-deposit-badge badge-gold">
                    👑 ĐÃ CỌC 500K
                  </div>
                </div>

                {/* Ticket 2 */}
                <div className="res-ticket-card">
                  <div className="ticket-top">
                    <span className="res-time-badge">20:00</span>
                    <span className="res-tag-status text-green">Đã xác nhận</span>
                  </div>
                  <h4 className="res-customer-name">Chị Lan Anh</h4>
                  <div className="res-meta-line">
                    <span>👥 4 Guests</span>
                    <span>·</span>
                    <span>T1-Bàn 2</span>
                  </div>
                  <div className="res-deposit-badge badge-green">
                    ✓ ĐÃ CỌC 200K
                  </div>
                </div>

                {/* Ticket 3 */}
                <div className="res-ticket-card">
                  <div className="ticket-top">
                    <span className="res-time-badge">21:00</span>
                    <span className="res-tag-status text-rose">Chờ xếp bàn</span>
                  </div>
                  <h4 className="res-customer-name">Anh Đinh Trọng</h4>
                  <div className="res-meta-line">
                    <span>👥 4 Guests</span>
                    <span>·</span>
                    <span>Chưa xếp bàn</span>
                  </div>
                  <div className="res-deposit-badge badge-rose">
                    ⏳ PENDING
                  </div>
                </div>
              </div>
            </div>

            {/* BXH Món Bán Chạy */}
            <div className="figma-card top-dishes-card">
              <div className="top-dishes-header">
                <h3 className="card-section-title">BXH Món Bán Chạy</h3>
                <span className="sub-tag-lbl">ĐÃ BÁN</span>
              </div>

              <div className="top-dishes-list">
                <div className="dish-rank-row">
                  <span className="rank-num rank-1">#1</span>
                  <span className="rank-dish-name">Wagyu A5</span>
                  <span className="rank-sold-count">18</span>
                </div>
                <div className="dish-rank-row">
                  <span className="rank-num rank-2">#2</span>
                  <span className="rank-dish-name">Giao Set Menu</span>
                  <span className="rank-sold-count">14</span>
                </div>
                <div className="dish-rank-row">
                  <span className="rank-num rank-3">#3</span>
                  <span className="rank-dish-name">Tôm Hùm</span>
                  <span className="rank-sold-count">11</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* =========================================================================
          MÀN HÌNH 2 (FIGMA NODE 3:3259): SƠ ĐỒ MẶT BẰNG 2D
          ========================================================================= */}
      {activeScreen === 'FLOOR_MAP' && (
        <main className="figma-floor-content">
          {/* Sub Navigation Bar for Floor Map */}
          <div className="floor-sub-bar">
            <div className="area-tabs-group">
              <button 
                className={`area-nav-btn ${selectedArea === 'SẢNH_CHÍNH' ? 'active' : ''}`}
                onClick={() => setSelectedArea('SẢNH_CHÍNH')}
              >
                <span>🪑 Sảnh Chính T1 (5 bàn)</span>
                <span className="dot-red-active">●</span>
              </button>
              <button 
                className={`area-nav-btn ${selectedArea === 'SÂN_VƯỜN' ? 'active' : ''}`}
                onClick={() => setSelectedArea('SÂN_VƯỜN')}
              >
                <span>🌿 Sân Vườn T2 (4 bàn)</span>
              </button>
              <button 
                className={`area-nav-btn ${selectedArea === 'VIP' ? 'active' : ''}`}
                onClick={() => setSelectedArea('VIP')}
              >
                <span>👑 Phòng VIP (2 phòng)</span>
              </button>
            </div>

            <div className="floor-tools-group">
              <div className="mode-toggle-pill">
                <button className="mode-btn active">((•)) Vận Hành Trực Tuyến</button>
                <button className="mode-btn">✏ Phác Thảo Kiến Trúc</button>
              </div>

              <span className="update-time-lbl">Cập nhật {timeString}</span>
              <button className="icon-tool-btn" title="Làm mới"><RotateCw size={15} /></button>
              <button className="icon-tool-btn" title="Toàn màn hình"><Maximize2 size={15} /></button>
            </div>
          </div>

          {/* Main Floor Layout Split Grid */}
          <div className="floor-layout-grid">
            {/* Left 2D Architectural Canvas */}
            <div className="architectural-canvas-card">
              <div className="canvas-top-bar">
                <div className="canvas-area-title">
                  <strong>Sảnh Chính — Tầng 1</strong>
                  <span>5 bàn · 22 chỗ ngồi</span>
                </div>
                <div className="live-sync-pill">
                  ● ĐỒNG BỘ TRỰC TIẾP
                </div>
              </div>

              {/* The 2D Floor Plan Perimeter Plan */}
              <div className="floor-2d-room-frame" style={{ transform: `scale(${zoomLevel})` }}>
                <span className="floor-level-tag">TẦNG 01</span>
                <div className="compass-rose">
                  <Compass size={20} />
                  <span>N</span>
                </div>

                {/* Decorative Garden Pond (Left) */}
                <div className="garden-pond-element">
                  <div className="pond-water">
                    <span className="pond-wave">≈≈≈</span>
                    <span className="pond-title">Garden pond</span>
                    <span className="pond-sub">HỒ</span>
                    <div className="pond-stone stone-1"></div>
                    <div className="pond-stone stone-2"></div>
                  </div>
                </div>

                {/* Open Bar & Kitchen (Top Center) */}
                <div className="open-kitchen-element">
                  <div className="kitchen-bar-block">
                    <span className="kitchen-title">OPEN BAR & KITCHEN</span>
                    <span className="kitchen-sub">BAR & BẾP</span>
                  </div>
                  {/* Bar stools */}
                  <div className="bar-stools-row">
                    <div className="stool"></div>
                    <div className="stool"></div>
                    <div className="stool"></div>
                    <div className="stool"></div>
                    <div className="stool"></div>
                    <div className="stool"></div>
                  </div>
                </div>

                {/* Dotted Pathway / Lối Đi Chính */}
                <div className="dotted-main-pathway">
                  <span className="pathway-lbl">LỐI ĐI CHÍNH</span>
                </div>

                {/* Main Entrance (Bottom) */}
                <div className="main-entrance-element">
                  <div className="entrance-arch"></div>
                  <span className="entrance-lbl">↑ CỬA CHÍNH</span>
                </div>

                {/* Interactive Tables in 2D Spatial Layout (Figma Positions) */}
                <div className="spatial-tables-layer">
                  {floorTables.map(t => {
                    const isSelected = t.id === selectedTableId;
                    return (
                      <div 
                        key={t.id}
                        className={`floor-table-node node-${t.id.replace(/\s+/g, '-')} status-${t.statusColor} shape-${t.shape} ${isSelected ? 'selected-table' : ''}`}
                        onClick={() => setSelectedTableId(t.id)}
                      >
                        {/* Chairs around table */}
                        {t.shape === 'rect' && (
                          <>
                            <div className="chair chair-top-1"></div>
                            <div className="chair chair-top-2"></div>
                            {t.chairs === 6 && <div className="chair chair-top-3"></div>}
                            <div className="chair chair-bot-1"></div>
                            <div className="chair chair-bot-2"></div>
                            {t.chairs === 6 && <div className="chair chair-bot-3"></div>}
                          </>
                        )}
                        {t.shape === 'circle' && (
                          <>
                            <div className="round-chair r-top"></div>
                            <div className="round-chair r-right"></div>
                            <div className="round-chair r-bottom"></div>
                            <div className="round-chair r-left"></div>
                          </>
                        )}

                        {/* Table Core Content */}
                        <div className="table-core-inner">
                          {isSelected && (
                            <div className="selected-check-badge">✓</div>
                          )}
                          <div className="t-name-row">
                            <span className="t-title">{t.name}</span>
                            <span className="t-cap">{t.capacity}</span>
                          </div>
                          <span className={`t-status-text color-${t.statusColor}`}>
                            • {t.statusText}
                          </span>
                          {t.subText && (
                            <span className="t-subtext">{t.subText}</span>
                          )}
                          {t.amount && t.amount !== '0 đ' && (
                            <span className="t-amount">{t.amount}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Zoom Controls */}
                <div className="zoom-controls-widget">
                  <button onClick={() => setZoomLevel(Math.max(0.8, zoomLevel - 0.1))}>-</button>
                  <span className="zoom-divider">|</span>
                  <button onClick={() => setZoomLevel(Math.min(1.3, zoomLevel + 0.1))}>+</button>
                </div>
              </div>

              {/* Bottom Status Legend */}
              <div className="canvas-bottom-legend">
                <span className="legend-title">Trạng thái bàn</span>
                <div className="legend-pills-row">
                  <span className="leg-pill"><span className="box-dot box-green"></span>Trống</span>
                  <span className="leg-pill"><span className="box-dot box-blue"></span>Đang ăn</span>
                  <span className="leg-pill"><span className="box-dot box-yellow"></span>Đã cọc / Giữ chỗ</span>
                  <span className="leg-pill"><span className="box-dot box-red"></span>Đang dọn / Cảnh báo</span>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Tổng Quan Khu Vực + Bàn Đang Chọn + Cảnh Báo */}
            <div className="floor-sidebar-col">
              {/* Card 1: Tổng Quan Khu Vực */}
              <div className="figma-card sidebar-overview-card">
                <h3 className="card-section-title">Tổng Quan Khu Vực</h3>
                
                <div className="area-summary-banner">
                  <span className="used-stat"><strong>5/5</strong> bàn đã sử dụng</span>
                  <span className="tag-status tag-full">ĐẦY</span>
                </div>

                <div className="multi-color-bar">
                  <div className="bar-seg seg-blue" style={{ width: '40%' }}></div>
                  <div className="bar-seg seg-yellow" style={{ width: '40%' }}></div>
                  <div className="bar-seg seg-red" style={{ width: '20%' }}></div>
                </div>

                <div className="four-metrics-grid">
                  <div className="m-item">
                    <span className="m-val text-blue">02</span>
                    <span className="m-lbl">Đang ăn</span>
                  </div>
                  <div className="m-item">
                    <span className="m-val text-yellow">02</span>
                    <span className="m-lbl">Đã cọc</span>
                  </div>
                  <div className="m-item">
                    <span className="m-val text-red">01</span>
                    <span className="m-lbl">Đang dọn</span>
                  </div>
                  <div className="m-item">
                    <span className="m-val text-green">00</span>
                    <span className="m-lbl">Trống</span>
                  </div>
                </div>
              </div>

              {/* Card 2: BÀN ĐANG CHỌN */}
              <div className="figma-card active-table-card">
                <span className="card-top-lbl">BÀN ĐANG CHỌN</span>
                
                <div className="active-table-head">
                  <h2 className="active-t-name">{activeTable.name}</h2>
                  <span className={`active-t-status-pill pill-${activeTable.statusColor}`}>
                    • {activeTable.statusText}
                  </span>
                </div>

                <div className="active-t-meta">
                  <span>👥 {activeTable.guests || activeTable.capacity} khách</span>
                  <span>⏱ {activeTable.duration}</span>
                </div>

                {/* Hóa đơn hiện tại */}
                <div className="table-bill-box">
                  <div className="bill-header-row">
                    <span>Hóa đơn hiện tại</span>
                    <strong>{activeTable.billCode}</strong>
                  </div>

                  <div className="bill-items-list">
                    {activeTable.billItems.length === 0 ? (
                      <div className="bill-empty">
                        <span>Bàn đang trong trạng thái {activeTable.statusText}.</span>
                        {activeTable.status === 'DIRTY' && (
                          <button 
                            className="btn-mark-cleaned"
                            onClick={() => handleCleanTable(activeTable.id)}
                          >
                            ✓ Xác nhận dọn xong bàn
                          </button>
                        )}
                      </div>
                    ) : (
                      activeTable.billItems.map((item, idx) => (
                        <div key={idx} className="bill-line-item">
                          <span>{item.qty}x {item.name}</span>
                          <span>{item.price}</span>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bill-total-row">
                    <span>Tạm tính</span>
                    <span className="bill-total-val">{activeTable.amount}</span>
                  </div>
                </div>

                {/* Primary Button */}
                <button className="btn-pos-detail">
                  <ExternalLink size={15} />
                  <span>Mở POS & Chi tiết hóa đơn</span>
                </button>

                {/* Action Links */}
                <div className="active-table-links-row">
                  <a href="#chuyen-ban" className="table-action-link">Chuyển bàn</a>
                  <a href="#ghep-ban" className="table-action-link">Ghép bàn</a>
                  <a href="#thanh-toan" className="table-action-link link-pay">Thanh toán →</a>
                </div>
              </div>

              {/* Card 3: 3 Đơn Chờ Xếp Bàn Alert */}
              <div className="figma-card pending-alert-card">
                <div className="alert-top-row">
                  <div className="alert-title-group">
                    <AlertTriangle size={18} className="icon-warn-red" />
                    <strong>3 đơn chờ xếp bàn</strong>
                  </div>
                  <span className="pending-pill-red">PENDING</span>
                </div>

                <p className="alert-body-desc">
                  Sảnh Chính hiện chưa có bàn trống. Kiểm tra Sân Vườn hoặc Phòng VIP.
                </p>

                <button className="btn-dispatch-res">
                  <span>Điều Phối Đặt Bàn</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
