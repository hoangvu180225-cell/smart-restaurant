import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Floor from './floorLayout';

const RestaurantContext = createContext();

export const INITIAL_TABLES = [
  // Khớp với sơ đồ bàn (floorLayout.js): mỗi bàn đôi 2 chỗ, bàn ghép = nhiều bàn đôi
  { id: 'T01', name: 'HG 1', area: 'Sảnh Hoàng Gia', capacity: 2, status: 'AVAILABLE' },
  { id: 'T02', name: 'HG 2', area: 'Sảnh Hoàng Gia', capacity: 2, status: 'AVAILABLE' },
  { id: 'T06', name: 'HG 3', area: 'Sảnh Hoàng Gia', capacity: 2, status: 'DIRTY' },
  { id: 'T07', name: 'HG 4', area: 'Sảnh Hoàng Gia', capacity: 2, status: 'AVAILABLE' },
  { id: 'T03', name: 'HG 5', area: 'Sảnh Hoàng Gia', capacity: 4, status: 'OCCUPIED', guests: 3, hostOtp: '8921', depositPaid: 500000, customer: 'Anh Hoàng', phone: '0912 888 321', source: 'Đặt trước · SR-240852' },
  { id: 'T04', name: 'HG 6', area: 'Sảnh Hoàng Gia', capacity: 4, status: 'OCCUPIED', guests: 4, hostOtp: '4512', depositPaid: 500000, customer: 'Chị Minh Thảo', phone: '0987 456 120', source: 'Khách vãng lai' },
  { id: 'T05', name: 'HG 7', area: 'Sảnh Hoàng Gia', capacity: 4, status: 'RESERVED', reserveTime: '19:00', customer: 'Nguyễn Văn A' },
  { id: 'V01', name: 'SV 1', area: 'Sân Vườn Ngoài Trời', capacity: 6, status: 'AVAILABLE' },
  { id: 'V02', name: 'SV 2', area: 'Sân Vườn Ngoài Trời', capacity: 4, status: 'AVAILABLE' },
  { id: 'V03', name: 'SV 3', area: 'Sân Vườn Ngoài Trời', capacity: 6, status: 'DIRTY' },
  { id: 'V04', name: 'SV 4', area: 'Sân Vườn Ngoài Trời', capacity: 2, status: 'AVAILABLE' },
  { id: 'V05', name: 'SV 5', area: 'Sân Vườn Ngoài Trời', capacity: 4, status: 'AVAILABLE' },
  { id: 'V06', name: 'SV 6', area: 'Sân Vườn Ngoài Trời', capacity: 2, status: 'AVAILABLE' },
  { id: 'V07', name: 'SV 7', area: 'Sân Vườn Ngoài Trời', capacity: 2, status: 'AVAILABLE' },
  { id: 'VIP01', name: 'VIP 1', area: 'Phòng VIP Royal', capacity: 4, status: 'AVAILABLE' },
  { id: 'VIP02', name: 'VIP 2', area: 'Phòng VIP Royal', capacity: 6, status: 'RESERVED', reserveTime: '18:30', customer: 'Khách đoàn Công ty An Phát' },
  { id: 'VIP03', name: 'VIP 3', area: 'Phòng VIP Royal', capacity: 6, status: 'AVAILABLE' },
];

export const INITIAL_MENU = [
  {
    id: 'm1',
    name: 'Khởi Set Menu (Cá chẽm sốt khế & Vị đồng quê)',
    category: 'Set Menu Trứ Danh',
    station: 'Bếp Nóng',
    price: 790000,
    image: '/assets/plated_seabass.jpg',
    description: 'Set menu 5 món tinh tế lấy cảm hứng từ mùa vụ đồng bằng, cá chẽm áp chảo da giòn cùng vị thanh khế ngọt.',
    isOutOfStock: false,
    tag: 'Bán chạy'
  },
  {
    id: 'm2',
    name: 'Giao Set Menu (Bò Wagyu Úc nướng than hồng)',
    category: 'Set Menu Trứ Danh',
    station: 'Bếp Nóng',
    price: 950000,
    image: '/assets/wagyu_dish.jpg',
    description: 'Bò Wagyu kết hợp gia vị rừng Tây Bắc, sốt nấm Truffle đen thơm nồng và rau củ nướng bơ tỏi.',
    isOutOfStock: false,
    tag: 'Signature'
  },
  {
    id: 'm3',
    name: 'Thịnh Set Menu (Tôm hùm Alaska & Bào ngư)',
    category: 'Set Menu Trứ Danh',
    station: 'Bếp Nóng',
    price: 1250000,
    image: '/assets/rice_terrace_hero.jpg',
    description: 'Đại tiệc hải vị đỉnh cao dành cho các buổi tiệc trọng đại, sốt bơ chanh thảo mộc Pháp.',
    isOutOfStock: false,
    tag: 'Cao cấp'
  },
  {
    id: 'm4',
    name: 'Gỏi Ngó Sen Tai Heo Giòn',
    category: 'Món Khai Vị',
    station: 'Bếp Lạnh',
    price: 185000,
    image: '/assets/plated_seabass.jpg',
    description: 'Ngó sen tươi giòn làng Trà Quế, tai heo giòn sần sật và nước sốt mắm chua ngọt truyền thống.',
    isOutOfStock: false,
    tag: 'Đặc sản'
  },
  {
    id: 'm5',
    name: 'Súp Bào Ngư Nấm Đông Cô Thượng Hạng',
    category: 'Món Khai Vị',
    station: 'Bếp Nóng',
    price: 350000,
    image: '/assets/hero_ambience.jpg',
    description: 'Nước dùng hầm từ xương gà và hải sâm 12 giờ, bào ngư tươi kèm nấm đông cô Nhật Bản.',
    isOutOfStock: false,
    tag: 'Bổ dưỡng'
  },
  {
    id: 'm6',
    name: 'Thăn Bò Wagyu Úc Truffle Đen',
    category: 'Món Chính Đương Đại',
    station: 'Bếp Nóng',
    price: 1250000,
    image: '/assets/wagyu_dish.jpg',
    description: '250g Wagyu thượng hạng vân mỡ cẩm thạch A5, nướng chín vừa tái kèm măng tây Đà Lạt.',
    isOutOfStock: false,
    tag: 'Chef Choice'
  },
  {
    id: 'm7',
    name: 'Tôm Hùm Alaska Đút Lò Phô Mai Pháp',
    category: 'Món Chính Đương Đại',
    station: 'Bếp Nóng',
    price: 980000,
    image: '/assets/plated_seabass.jpg',
    description: 'Tôm tươi sống đút lò cùng phô mai Gruyère & Mozzarella béo ngậy, bánh mì bơ tỏi.',
    isOutOfStock: false,
    tag: 'Hot'
  },
  {
    id: 'm8',
    name: 'Château Margaux Grand Cru 2018',
    category: 'Hầm Rượu Vang & Đồ Uống',
    station: 'Quầy Bar',
    price: 2450000,
    image: '/assets/vip_dining.jpg',
    description: 'Vang đỏ Bordeaux hảo hạng từ Pháp, hương hoa mọng, tuyết tùng và hậu vị gỗ sồi êm mượt.',
    isOutOfStock: false,
    tag: 'Vintage'
  },
  {
    id: 'm9',
    name: 'Sommelier Wine Pairing (4 Glasses)',
    category: 'Hầm Rượu Vang & Đồ Uống',
    station: 'Quầy Bar',
    price: 650000,
    image: '/assets/vip_dining.jpg',
    description: 'Tuyển tập 4 ly rượu vang tinh tế được sommelier tuyển chọn để sánh đôi trọn vẹn từng món ăn.',
    isOutOfStock: false,
    tag: 'Khuyên dùng'
  },
  {
    id: 'm10',
    name: 'Trà Hoa Sen Cung Đình Huế',
    category: 'Hầm Rượu Vang & Đồ Uống',
    station: 'Quầy Bar',
    price: 950000 / 10,
    image: '/assets/rice_terrace_hero.jpg',
    description: 'Trà ướp hoa sen bách diệp Tây Hồ thơm thanh tao, giúp thanh vị và thư giãn tinh thần.',
    isOutOfStock: false,
    tag: 'Thanh mát'
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'ORD-101',
    tableId: 'T03',
    tableName: 'HG 5',
    guestCount: 3,
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    station: 'Bếp Nóng',
    items: [
      { id: 'item-1', menuId: 'm4', name: 'Gỏi Ngó Sen Tai Heo Giòn', qty: 1, price: 185000, station: 'Bếp Lạnh', status: 'SERVED', orderedBy: 'Hoàng (Host)', note: 'Ít ớt' },
      { id: 'item-2', menuId: 'm2', name: 'Giao Set Menu (Bò Wagyu Úc)', qty: 2, price: 950000, station: 'Bếp Nóng', status: 'COOKING', orderedBy: 'Minh Thảo', note: 'Thịt chín vừa Medium' },
      { id: 'item-3', menuId: 'm9', name: 'Sommelier Wine Pairing (4 Ly)', qty: 1, price: 650000, station: 'Quầy Bar', status: 'READY', orderedBy: 'Hoàng (Host)', note: 'Phục vụ kèm tráng miệng' }
    ]
  },
  {
    id: 'ORD-102',
    tableId: 'T04',
    tableName: 'HG 6',
    guestCount: 4,
    createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    station: 'Bếp Nóng',
    items: [
      { id: 'item-4', menuId: 'm6', name: 'Thăn Bò Wagyu Úc Truffle Đen', qty: 1, price: 1250000, station: 'Bếp Nóng', status: 'PENDING', orderedBy: 'Vũ Khách VIP', note: 'Không lấy hành tây' },
      { id: 'item-5', menuId: 'm1', name: 'Khởi Set Menu (Cá chẽm sốt khế)', qty: 2, price: 790000, station: 'Bếp Nóng', status: 'PENDING', orderedBy: 'Anh Tuấn', note: '' },
      { id: 'item-6', menuId: 'm8', name: 'Château Margaux Grand Cru 2018', qty: 1, price: 2450000, station: 'Quầy Bar', status: 'COOKING', orderedBy: 'Vũ Khách VIP', note: 'Decant 15 phút' }
    ]
  },
  {
    id: 'ORD-103',
    tableId: 'T03',
    tableName: 'HG 5',
    guestCount: 3,
    createdAt: new Date(Date.now() - 9 * 60 * 1000).toISOString(),
    station: 'Bếp Nóng',
    items: [
      { id: 'item-7', menuId: 'm5', name: 'Súp Bào Ngư Nấm Đông Cô Thượng Hạng', qty: 2, price: 350000, station: 'Bếp Nóng', status: 'PENDING', orderedBy: 'Minh Thảo', note: '' },
      { id: 'item-8', menuId: 'm10', name: 'Trà Hoa Sen Cung Đình Huế', qty: 3, price: 95000, station: 'Quầy Bar', status: 'PENDING', orderedBy: 'Hoàng (Host)', note: 'Ít đường' }
    ]
  }
];

export const INITIAL_SERVICE_CALLS = [
  { id: 'SRV-01', tableId: 'T04', tableName: 'HG 6', type: 'Thêm đá & Khăn lạnh', time: '3 phút trước', status: 'PENDING' },
  { id: 'SRV-02', tableId: 'T03', tableName: 'HG 5', type: 'Gọi nhân viên tư vấn rượu', time: '12 phút trước', status: 'RESOLVED' }
];

export const INITIAL_AUDIT_LOGS = [
  { id: 'LOG-1', time: '14:15:30', action: 'AI_TABLE_ALLOCATION', detail: 'Hệ thống AI tự động phân bổ Bàn 05 cho khách hẹn 19:00 (Tối ưu hóa công suất lấp đầy)', actor: 'AI Engine', triggerVerified: true },
  { id: 'LOG-2', time: '14:40:12', action: 'SUBMIT_ORDER_OTP', detail: 'Bàn 03: Chủ bàn Host nhập OTP #8921 chốt đơn 3 món gửi bếp KDS thành công', actor: 'Host Customer', triggerVerified: true },
  { id: 'LOG-3', time: '14:46:05', action: 'KDS_STATUS_CHANGE', detail: 'Bếp trưởng cập nhật món "Gỏi Ngó Sen" sang READY', actor: 'Chef Kitchen', triggerVerified: true },
  { id: 'LOG-4', time: '14:52:18', action: 'KDS_STATUS_CHANGE', detail: 'Bếp trạm Bò Wagyu chuyển sang COOKING - Đã khóa quyền tự hủy của khách', actor: 'Kitchen Display', triggerVerified: true }
];

export const INITIAL_STAFF = [
  { id: 'NV01', name: 'Trần Văn Quản', role: 'MANAGER', phone: '0903 112 456', shift: 'Ca tối', status: 'ACTIVE', lastLogin: 'Đang trực' },
  { id: 'NV02', name: 'Lê Minh', role: 'WAITER', phone: '0912 334 778', shift: 'Ca tối', status: 'ACTIVE', lastLogin: 'Đang trực' },
  { id: 'NV03', name: 'Phạm Thu Hà', role: 'CASHIER', phone: '0987 221 093', shift: 'Ca tối', status: 'ACTIVE', lastLogin: 'Đang trực' },
  { id: 'NV04', name: 'Nguyễn Đức Bếp', role: 'CHEF', phone: '0938 445 120', shift: 'Ca tối', status: 'ACTIVE', lastLogin: 'Đang trực' },
  { id: 'NV05', name: 'Võ Hoài An', role: 'WAITER', phone: '0905 667 812', shift: 'Ca sáng', status: 'ACTIVE', lastLogin: 'Hôm nay 14:02' },
  { id: 'NV06', name: 'Đặng Quốc Bảo', role: 'CHEF', phone: '0977 102 334', shift: 'Ca sáng', status: 'ACTIVE', lastLogin: 'Hôm nay 13:40' },
  { id: 'NV07', name: 'Hồ Ngọc Mai', role: 'WAITER', phone: '0918 556 290', shift: 'Ca sáng', status: 'LOCKED', lastLogin: '28/10/2026' },
];

// Hạng hội viên: xét theo tổng chi tiêu 12 tháng gần nhất (đ); rate = % hoàn điểm trên hoá đơn
export const INITIAL_TIERS = [
  { key: 'MEMBER', label: 'Thành viên', min: 0, rate: 3, perk: 'Tích điểm 3% · ưu đãi sinh nhật' },
  { key: 'SILVER', label: 'Bạc', min: 5000000, rate: 5, perk: 'Tích điểm 5% · tặng món tráng miệng' },
  { key: 'GOLD', label: 'Vàng', min: 15000000, rate: 7, perk: 'Tích điểm 7% · ưu tiên giữ bàn giờ cao điểm' },
  { key: 'DIAMOND', label: 'Kim cương', min: 40000000, rate: 10, perk: 'Tích điểm 10% · phòng VIP miễn cọc · quà sinh nhật' },
];
export const tierFor = (spent, tiers) => [...tiers].sort((a, b) => b.min - a.min).find(t => spent >= t.min) || tiers[0];

const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
export const INITIAL_CUSTOMERS = [
  { id: 'KH001', name: 'Khách đoàn Công ty An Phát', phone: '0903 555 210', email: 'sukien@anphat.vn', birthday: '', spent: 48600000, visits: 9, points: 4860, lastVisit: daysAgo(12), joinedAt: '2025-03-02', status: 'ACTIVE', note: 'Khách doanh nghiệp, xuất hoá đơn VAT', tierOverride: null },
  { id: 'KH002', name: 'Nguyễn Văn A', phone: '0912 345 678', email: 'nva@gmail.com', birthday: '1990-12-20', spent: 16800000, visits: 14, points: 1176, lastVisit: daysAgo(6), joinedAt: '2025-06-15', status: 'ACTIVE', note: 'Thích bàn gần cửa sổ', tierOverride: null },
  { id: 'KH003', name: 'Anh Hoàng', phone: '0912 888 321', email: '', birthday: '1986-04-11', spent: 9200000, visits: 7, points: 460, lastVisit: daysAgo(0), joinedAt: '2025-09-01', status: 'ACTIVE', note: '', tierOverride: null },
  { id: 'KH004', name: 'Chị Lan Anh', phone: '0987 112 233', email: 'lananh.ng@gmail.com', birthday: '1994-08-05', spent: 3400000, visits: 3, points: 102, lastVisit: daysAgo(30), joinedAt: '2026-02-10', status: 'ACTIVE', note: 'Dị ứng hải sản có vỏ', tierOverride: null },
  { id: 'KH005', name: 'Anh Đình Trọng', phone: '0935 778 899', email: '', birthday: '', spent: 1250000, visits: 1, points: 37, lastVisit: daysAgo(45), joinedAt: '2026-10-22', status: 'ACTIVE', note: '', tierOverride: null },
  { id: 'KH006', name: 'Chị Minh Thảo', phone: '0987 456 120', email: 'thao.minh@outlook.com', birthday: '1992-12-11', spent: 21500000, visits: 18, points: 1505, lastVisit: daysAgo(0), joinedAt: '2024-11-30', status: 'ACTIVE', note: 'Hay đặt Giao Set Menu', tierOverride: null },
  { id: 'KH007', name: 'Trần Quốc Bảo', phone: '0909 221 455', email: 'bao.tq@gmail.com', birthday: '1979-01-25', spent: 62300000, visits: 26, points: 6230, lastVisit: daysAgo(3), joinedAt: '2024-05-18', status: 'ACTIVE', note: 'Khách VIP lâu năm', tierOverride: null },
  { id: 'KH008', name: 'Lê Thu Trang', phone: '0978 300 612', email: '', birthday: '', spent: 640000, visits: 1, points: 19, lastVisit: daysAgo(90), joinedAt: '2026-09-02', status: 'LOCKED', note: 'Huỷ đặt bàn không báo 3 lần', tierOverride: null },
];

// Trang đích sau đăng nhập theo vai trò
export const ROLE_HOME = {
  MANAGER: { path: '/dashboard', label: 'Quản lý' },
  WAITER: { path: '/staff', label: 'Phục vụ' },
  CASHIER: { path: '/staff', label: 'Thu ngân' },
  CHEF: { path: '/kds', label: 'Bếp' },
};
export const DEMO_PASSWORD = '123456';

// Khu vực nhà hàng — dùng chung cho Homepage (đặt bàn) và Dashboard (công suất theo khu)
export const AREAS = ['Sảnh Hoàng Gia', 'Sân Vườn Ngoài Trời', 'Phòng VIP Royal'];

const todayISO = () => new Date().toISOString().split('T')[0];
const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();

// Đặt bàn: khách tạo từ Homepage, quản lý xếp bàn trên Dashboard
export const INITIAL_RESERVATIONS = [
  { id: 'R-1001', code: 'SR-240931', name: 'Khách đoàn Công ty An Phát', phone: '0903 555 210', date: todayISO(), time: '18:30', guests: 6, area: 'Phòng VIP Royal', tableName: 'VIP 2', deposit: 1000000, status: 'CONFIRMED', note: 'Tiệc tri ân khách hàng', source: 'Hotline' },
  { id: 'R-1002', code: 'SR-240977', name: 'Nguyễn Văn A', phone: '0912 345 678', date: todayISO(), time: '19:00', guests: 4, area: 'Sảnh Hoàng Gia', tableName: 'HG 7', deposit: 200000, status: 'CONFIRMED', note: 'Sinh nhật, cần bánh kem', source: 'Website' },
  { id: 'R-1003', code: 'SR-241015', name: 'Chị Lan Anh', phone: '0987 112 233', date: todayISO(), time: '20:00', guests: 4, area: 'Sân Vườn Ngoài Trời', tableName: '', deposit: 0, status: 'PENDING', note: '', source: 'Website' },
  { id: 'R-1004', code: 'SR-241042', name: 'Anh Đình Trọng', phone: '0935 778 899', date: todayISO(), time: '21:00', guests: 2, area: 'Sảnh Hoàng Gia', tableName: '', deposit: 0, status: 'PENDING', note: 'Bàn gần cửa sổ', source: 'Website' },
];

// Hóa đơn đã thanh toán trong ngày (dữ liệu mẫu) — nguồn tính doanh thu & món bán chạy
const pay = (id, mins, tableName, area, guests, method, items) => ({
  id, tableName, area, guests, method, paidAt: minutesAgo(mins), items,
  amount: items.reduce((s, i) => s + i.qty * i.price, 0),
});
export const INITIAL_PAYMENTS = [
  pay('HD-0381', 290, 'HG 2', 'Sảnh Hoàng Gia', 2, 'VietQR', [{ menuId: 'm1', name: 'Khởi Set Menu', qty: 2, price: 790000 }, { menuId: 'm10', name: 'Trà Hoa Sen Cung Đình Huế', qty: 2, price: 95000 }]),
  pay('HD-0382', 255, 'SV 1', 'Sân Vườn Ngoài Trời', 4, 'Thẻ', [{ menuId: 'm2', name: 'Giao Set Menu', qty: 4, price: 950000 }, { menuId: 'm4', name: 'Gỏi Ngó Sen Tai Heo Giòn', qty: 2, price: 185000 }]),
  pay('HD-0383', 230, 'HG 6', 'Sảnh Hoàng Gia', 6, 'VietQR', [{ menuId: 'm3', name: 'Thịnh Set Menu', qty: 6, price: 1250000 }, { menuId: 'm9', name: 'Sommelier Wine Pairing (4 Ly)', qty: 1, price: 650000 }]),
  pay('HD-0384', 190, 'HG 1', 'Sảnh Hoàng Gia', 2, 'Tiền mặt', [{ menuId: 'm6', name: 'Thăn Bò Wagyu Úc Truffle Đen', qty: 2, price: 1250000 }, { menuId: 'm5', name: 'Súp Bào Ngư Nấm Đông Cô', qty: 2, price: 350000 }]),
  pay('HD-0385', 150, 'VIP 2', 'Phòng VIP Royal', 8, 'VietQR', [{ menuId: 'm2', name: 'Giao Set Menu', qty: 8, price: 950000 }, { menuId: 'm8', name: 'Château Margaux Grand Cru 2018', qty: 2, price: 2450000 }]),
  pay('HD-0386', 95, 'SV 1', 'Sân Vườn Ngoài Trời', 3, 'VietQR', [{ menuId: 'm7', name: 'Tôm Hùm Alaska Đút Lò', qty: 2, price: 980000 }, { menuId: 'm4', name: 'Gỏi Ngó Sen Tai Heo Giòn', qty: 1, price: 185000 }, { menuId: 'm10', name: 'Trà Hoa Sen Cung Đình Huế', qty: 3, price: 95000 }]),
  pay('HD-0387', 45, 'HG 2', 'Sảnh Hoàng Gia', 4, 'Thẻ', [{ menuId: 'm6', name: 'Thăn Bò Wagyu Úc Truffle Đen', qty: 3, price: 1250000 }, { menuId: 'm1', name: 'Khởi Set Menu', qty: 1, price: 790000 }]),
];

const RES_KEY = 'sr-reservations-v2'; // đổi khoá khi dữ liệu mẫu thay đổi
const loadReservations = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(RES_KEY) || 'null');
    return Array.isArray(saved) && saved.length ? saved : INITIAL_RESERVATIONS;
  } catch { return INITIAL_RESERVATIONS; }
};

export function RestaurantProvider({ children }) {
  const [tables, setTables] = useState(INITIAL_TABLES);
  const [menu, setMenu] = useState(INITIAL_MENU);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [serviceCalls, setServiceCalls] = useState(INITIAL_SERVICE_CALLS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [activeTableId, setActiveTableId] = useState('T03'); // Bàn mặc định cho khách quét QR
  const [floor, setFloor] = useState(Floor.INITIAL_FLOOR); // Sơ đồ bàn đôi & bàn ghép (Manager)
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [tiers, setTiers] = useState(INITIAL_TIERS);
  const [reservations, setReservations] = useState(loadReservations);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);

  // Lưu đặt bàn vào trình duyệt để Homepage (đặt) và Dashboard (xếp bàn) thấy cùng dữ liệu, kể cả khác tab
  useEffect(() => {
    localStorage.setItem(RES_KEY, JSON.stringify(reservations));
  }, [reservations]);
  useEffect(() => {
    const onStorage = (e) => { if (e.key === RES_KEY) setReservations(loadReservations()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addReservation = (data) => {
    const code = `SR-${Math.floor(100000 + Math.random() * 900000)}`;
    const guests = Number(data.guests) || 2;
    const deposit = data.area === 'Phòng VIP Royal' || guests >= 6 ? 500000 : 0;
    const res = { id: `R-${Date.now().toString().slice(-6)}`, code, status: 'PENDING', tableName: '', source: 'Website', note: '', ...data, guests, deposit };
    setReservations(prev => [...prev, res]);
    // Khách đặt bàn lần đầu → tự tạo tài khoản khách hàng hạng Thành viên
    const norm = (p) => (p || '').replace(/\s/g, '');
    setCustomers(prev => prev.some(c => norm(c.phone) === norm(res.phone)) ? prev : [...prev, {
      id: `KH${String(prev.length + 1).padStart(3, '0')}`, name: res.name, phone: res.phone, email: res.email || '', birthday: '',
      spent: 0, visits: 0, points: 0, lastVisit: '', joinedAt: new Date().toISOString().slice(0, 10), status: 'ACTIVE', note: '', tierOverride: null, source: 'Website',
    }]);
    addAuditLog('RESERVATION_CREATED', `Khách ${res.name} đặt bàn ${res.guests} người lúc ${res.time} ngày ${res.date} (${res.area || 'chưa chọn khu'}) · Mã ${code}`, 'Customer Website');
    return res;
  };
  const updateReservation = (id, patch) => setReservations(prev => prev.map(r => r.id === id ? { ...r, ...patch } : r));

  // Áp dụng một thao tác sơ đồ bàn; trả về lỗi (nếu có) để UI hiển thị
  const applyFloor = (fn, ...args) => {
    const res = fn(floor, ...args);
    if (!res.error) setFloor(res.floor);
    return res;
  };
  const floorActions = {
    moveTable: (id, col, row) => applyFloor(Floor.moveTable, id, col, row),
    joinTables: (src, dst) => applyFloor(Floor.joinTables, src, dst),
    splitTable: (id) => applyFloor(Floor.splitTable, id),
    renameTable: (id, name) => applyFloor(Floor.renameTable, id, name),
    addUnitTable: (area) => applyFloor(Floor.addUnitTable, area),
  };

  // Cấu hình thực đơn (Manager)
  const updateMenuItem = (id, patch) => setMenu(prev => prev.map(m => m.id === id ? { ...m, ...patch } : m));
  const addMenuItem = (item) => setMenu(prev => [...prev, { id: `m${Date.now().toString().slice(-5)}`, isOutOfStock: false, image: '/assets/plated_seabass.jpg', description: '', ...item }]);

  // Tài khoản nhân viên (Manager)
  const addCustomer = (data) => {
    const c = { id: `KH${String(customers.length + 1).padStart(3, '0')}`, email: '', birthday: '', spent: 0, visits: 0, points: 0, lastVisit: '', joinedAt: new Date().toISOString().slice(0, 10), status: 'ACTIVE', note: '', tierOverride: null, ...data };
    setCustomers(prev => [...prev, c]);
    addAuditLog('CUSTOMER_CREATED', `Tạo tài khoản khách hàng ${c.name} (${c.phone})`, 'Manager');
    return c;
  };
  const updateCustomer = (id, patch) => setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c));
  const adjustPoints = (id, delta, reason) => {
    const c = customers.find(x => x.id === id);
    if (!c) return;
    setCustomers(prev => prev.map(x => x.id === id ? { ...x, points: Math.max(0, x.points + delta) } : x));
    addAuditLog('CUSTOMER_POINTS', `${delta > 0 ? 'Cộng' : 'Trừ'} ${Math.abs(delta)} điểm cho ${c.name}${reason ? ` — ${reason}` : ''}`, 'Manager');
  };
  const updateTier = (key, patch) => setTiers(prev => prev.map(t => t.key === key ? { ...t, ...patch } : t));

  const updateStaff = (id, patch) => setStaff(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));
  // Đăng nhập demo: mã NV hoặc SĐT + mật khẩu chung DEMO_PASSWORD → trả về trang theo vai trò
  const loginStaff = (username, password) => {
    const key = username.trim().toUpperCase().replace(/\s/g, '');
    const user = staff.find(s => s.id === key || s.phone.replace(/\s/g, '') === key);
    if (!user || password !== DEMO_PASSWORD) return { error: 'Sai tài khoản hoặc mật khẩu.' };
    if (user.status === 'LOCKED') return { error: 'Tài khoản đang bị khoá, vui lòng liên hệ quản lý.' };
    setStaff(prev => prev.map(s => s.id === user.id ? { ...s, lastLogin: 'Đang trực' } : s));
    addAuditLog('STAFF_LOGIN', `${user.name} (${ROLE_HOME[user.role].label}) đăng nhập`, user.name);
    sessionStorage.setItem('sr-user', JSON.stringify({ id: user.id, name: user.name, role: user.role }));
    return { user, path: ROLE_HOME[user.role].path };
  };

  const addStaff = (member) => setStaff(prev => [...prev, { id: `NV${String(prev.length + 1).padStart(2, '0')}`, status: 'ACTIVE', lastLogin: 'Chưa đăng nhập', ...member }]);

  // Ghi nhật ký kiểm toán bất biến (Immutable Audit Log)
  const addAuditLog = (action, detail, actor) => {
    const newLog = {
      id: `LOG-${Date.now().toString().slice(-4)}`,
      time: new Date().toLocaleTimeString(),
      action,
      detail,
      actor,
      triggerVerified: true
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Khách gửi giỏ hàng chốt đơn qua Host OTP (US07, US08)
  const submitCartOrder = (tableId, cartItems, hostOtp) => {
    const table = tables.find(t => t.id === tableId);
    if (!table) return { success: false, message: 'Bàn không tồn tại!' };
    
    // Kiểm tra Host OTP (mặc định chấp nhận mã bàn hoặc '8921', '4512', '1234')
    const validOtps = [table.hostOtp, '8921', '4512', '1234', '0000'];
    if (!validOtps.includes(hostOtp)) {
      return { success: false, message: 'Mã Host OTP không chính xác! Vui lòng hỏi chủ bàn.' };
    }

    const newOrderId = `ORD-${Math.floor(100 + Math.random() * 900)}`;
    const formattedItems = cartItems.map((item, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      menuId: item.id,
      name: item.name,
      qty: item.qty,
      price: item.price,
      station: item.station || 'Bếp Nóng',
      status: 'PENDING',
      orderedBy: item.orderedBy || 'Khách tại bàn',
      note: item.note || ''
    }));

    const newOrder = {
      id: newOrderId,
      tableId: table.id,
      tableName: table.name,
      guestCount: table.guests || 2,
      createdAt: new Date().toISOString(),
      station: 'Bếp Nóng',
      items: formattedItems
    };

    setOrders(prev => [newOrder, ...prev]);

    // Cập nhật trạng thái bàn sang OCCUPIED nếu đang trống
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'OCCUPIED' } : t));

    addAuditLog('SUBMIT_ORDER_OTP', `${table.name}: Chủ bàn nhập OTP #${hostOtp} gửi ${formattedItems.length} món vào bếp`, 'Host Guest');
    return { success: true, orderId: newOrderId };
  };

  // Khách tự hủy món đang PENDING (US10)
  const cancelOrderItem = (orderId, itemId, reason = 'Khách đổi món') => {
    let canceledName = '';
    let tableName = '';

    setOrders(prev => prev.map(ord => {
      if (ord.id !== orderId) return ord;
      tableName = ord.tableName;
      return {
        ...ord,
        items: ord.items.filter(item => {
          if (item.id === itemId) {
            canceledName = item.name;
            return false;
          }
          return true;
        })
      };
    }).filter(ord => ord.items.length > 0));

    addAuditLog('CANCEL_PENDING_ITEM', `${tableName}: Khách tự bấm hủy món "${canceledName}" (Lý do: ${reason}). Trừ bill tức thì.`, 'Customer Self-Service');
  };

  // Bếp chạm 1-chạm đổi trạng thái món: PENDING -> COOKING -> READY (US09)
  // Chuyển trạng thái món. `qty` < số lượng gọi → tách: phần `qty` đi tiếp, phần còn lại giữ nguyên trạng thái.
  // Các phần tách từ cùng một món tự gộp lại khi về cùng trạng thái.
  const NEXT_STATUS = { PENDING: 'COOKING', COOKING: 'READY', READY: 'SERVED' };
  const advanceItemStatus = (orderId, itemId, qty) => {
    const order = orders.find(o => o.id === orderId);
    const item = order?.items.find(i => i.id === itemId);
    if (!item || !NEXT_STATUS[item.status]) return;
    const nextStatus = NEXT_STATUS[item.status];
    const moveQty = Math.min(Math.max(Number(qty) || item.qty, 1), item.qty);
    const rootId = item.rootId || item.id;
    const splitId = `${rootId}-s${Date.now().toString().slice(-6)}`;

    setOrders(prev => prev.map(ord => {
      if (ord.id !== orderId) return ord;
      let items = ord.items.flatMap(i => {
        if (i.id !== itemId) return [i];
        if (moveQty >= i.qty) return [{ ...i, status: nextStatus }];
        return [{ ...i, qty: i.qty - moveQty }, { ...i, id: splitId, rootId, qty: moveQty, status: nextStatus }];
      });
      // Gộp các phần cùng gốc, cùng trạng thái
      const merged = [];
      items.forEach(i => {
        const same = merged.find(m => (m.rootId || m.id) === (i.rootId || i.id) && m.status === i.status);
        if (same) same.qty += i.qty; else merged.push({ ...i });
      });
      return { ...ord, items: merged };
    }));

    const part = moveQty < item.qty ? ` (${moveQty}/${item.qty} phần)` : '';
    addAuditLog('KDS_TOUCH_STATUS', `Trạm bếp chuyển món "${item.name}"${part} (${order.tableName}) sang [${nextStatus}]`, 'Kitchen Chef');
  };

  // Đổi trạng thái toàn bộ món trong vé đơn
  const advanceAllItemsInOrder = (orderId, targetStatus) => {
    setOrders(prev => prev.map(ord => {
      if (ord.id !== orderId) return ord;
      return {
        ...ord,
        items: ord.items.map(item => ({ ...item, status: targetStatus }))
      };
    }));
    addAuditLog('KDS_ORDER_BULK', `Trạm bếp cập nhật toàn bộ món vé #${orderId} sang [${targetStatus}]`, 'Kitchen Chef');
  };

  // Bếp bật/tắt trạng thái hết món (US17)
  const toggleOutOfStock = (menuId) => {
    setMenu(prev => prev.map(m => {
      if (m.id !== menuId) return m;
      const updatedState = !m.isOutOfStock;
      addAuditLog('MENU_STOCK_TOGGLE', `Bếp chuyển món "${m.name}" sang [${updatedState ? 'HẾT MÓN (OUT OF STOCK)' : 'CÒN HÀNG'}]`, 'Head Chef');
      return { ...m, isOutOfStock: updatedState };
    }));
  };

  // Chuông gọi phục vụ thông minh (US12)
  const callService = (tableId, type, note = '') => {
    const table = tables.find(t => t.id === tableId);
    const newCall = {
      id: `SRV-${Date.now().toString().slice(-3)}`,
      tableId,
      tableName: table ? table.name : tableId,
      type: `${type}${note ? ` (${note})` : ''}`,
      time: 'Vừa xong',
      status: 'PENDING'
    };
    setServiceCalls(prev => [newCall, ...prev]);
    addAuditLog('SERVICE_BELL_CALL', `${newCall.tableName} bấm chuông: "${newCall.type}"`, 'Customer Bell');
  };

  const resolveServiceCall = (callId) => {
    setServiceCalls(prev => prev.map(c => c.id === callId ? { ...c, status: 'RESOLVED' } : c));
    addAuditLog('SERVICE_BELL_RESOLVED', `Nhân viên đã phục vụ xong yêu cầu #${callId}`, 'Waiter Staff');
  };

  // Khách tự thanh toán tại bàn (Pay-at-table) khấu trừ cọc 100% (US13)
  const payAtTable = (tableId, finalAmount, depositDeducted) => {
    const table = tables.find(t => t.id === tableId);
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'DIRTY', depositPaid: 0 } : t));
    
    // Ghi hóa đơn vào doanh thu, rồi đóng các order của bàn
    const tableOrders = orders.filter(ord => ord.tableId === tableId);
    if (tableOrders.length) {
      setPayments(prev => [...prev, {
        id: `HD-${Date.now().toString().slice(-4)}`,
        tableName: table?.name || tableId,
        area: table?.area || '',
        guests: table?.guests || tableOrders[0].guestCount || 0,
        method: 'VietQR',
        paidAt: new Date().toISOString(),
        items: tableOrders.flatMap(o => o.items.map(i => ({ menuId: i.menuId, name: i.name, qty: i.qty, price: i.price }))),
        amount: finalAmount,
      }]);
    }
    setOrders(prev => prev.filter(ord => ord.tableId !== tableId));

    addAuditLog('PAY_AT_TABLE_COMPLETED', `${table?.name || tableId}: Thanh toán thành công ${finalAmount.toLocaleString('vi-VN')}đ (Đã khấu trừ 100% cọc: ${depositDeducted.toLocaleString('vi-VN')}đ). Bàn chuyển sang DIRTY.`, 'Customer VietQR Pay');
  };

  // Nhân viên hoàn thành dọn bàn (US14)
  const cleanTable = (tableId) => {
    const table = tables.find(t => t.id === tableId);
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, status: 'AVAILABLE', guests: null, hostOtp: null } : t));
    addAuditLog('TABLE_CLEANED', `Nhân viên xác nhận dọn xong ${table?.name || tableId}. Đưa bàn về AVAILABLE sẵn sàng đón khách mới.`, 'Staff Concierge');
  };

  return (
    <RestaurantContext.Provider value={{
      tables,
      setTables,
      menu,
      orders,
      serviceCalls,
      auditLogs,
      activeTableId,
      setActiveTableId,
      submitCartOrder,
      cancelOrderItem,
      advanceItemStatus,
      advanceAllItemsInOrder,
      toggleOutOfStock,
      callService,
      resolveServiceCall,
      payAtTable,
      cleanTable,
      addAuditLog,
      floor,
      floorActions,
      updateMenuItem,
      addMenuItem,
      staff,
      updateStaff,
      customers,
      addCustomer,
      updateCustomer,
      adjustPoints,
      tiers,
      updateTier,
      addStaff,
      loginStaff,
      reservations,
      addReservation,
      updateReservation,
      payments
    }}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within a RestaurantProvider');
  }
  return context;
}
