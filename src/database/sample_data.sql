-- =============================================================================
-- SMARTRESTAURANT — SEED DATA (Mẫu dữ liệu khởi tạo chuẩn hóa)
-- Synchronized with src/database/schema.sql & docs/DATABASE.md
-- =============================================================================

-- 1. CHI NHÁNH & KHU VỰC
INSERT INTO branches (name, address, phone) VALUES
('SmartRestaurant — Chi Nhánh Q.1 Flagship', '128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM', '1900888999');

INSERT INTO areas (branch_id, name, code, surcharge_percent, description) VALUES
(1, 'Sảnh Hoàng Gia', 'MAIN_HALL', 0.00, 'Không gian trung tâm sang trọng với trần cao và ánh sáng ấm.'),
(1, 'Sân Vườn Ngoài Trời', 'TERRACE', 0.00, 'Không gian thoáng mát ngoài trời phù hợp tiệc tối nhẹ nhàng.'),
(1, 'Phòng VIP Royal', 'VIP_ROYAL', 10.00, 'Phòng tiệc riêng tư cách âm, phục vụ riêng và phụ thu 10%.');

-- 2. TÀI KHOẢN MẪU (5 vai trò chuẩn RBAC, mật khẩu mặc định: 'password123')
INSERT INTO users (branch_id, username, password_hash, full_name, phone, role) VALUES
(1, 'admin', '$2b$10$Mk6ZacOM5gOzF.FEjJEPU.4eAhoOeB0FtIE4lxfDRG8kUyxEY4nke', 'Nguyễn Hoàng Admin', '0901000001', 'ADMIN'),
(1, 'manager1', '$2b$10$Mk6ZacOM5gOzF.FEjJEPU.4eAhoOeB0FtIE4lxfDRG8kUyxEY4nke', 'Trần Văn Quản Lý', '0901000002', 'MANAGER'),
(1, 'staff1', '$2b$10$Mk6ZacOM5gOzF.FEjJEPU.4eAhoOeB0FtIE4lxfDRG8kUyxEY4nke', 'Phạm Minh Phục Vụ', '0901000003', 'STAFF_CONCIERGE'),
(1, 'chef1', '$2b$10$Mk6ZacOM5gOzF.FEjJEPU.4eAhoOeB0FtIE4lxfDRG8kUyxEY4nke', 'Lê Quốc Bếp Trưởng', '0901000004', 'CHEF'),
(NULL, 'customer1', '$2b$10$Mk6ZacOM5gOzF.FEjJEPU.4eAhoOeB0FtIE4lxfDRG8kUyxEY4nke', 'Vũ Quốc Khách VIP', '0909999888', 'CUSTOMER'),
(NULL, 'guest_qr', '$2b$10$Mk6ZacOM5gOzF.FEjJEPU.4eAhoOeB0FtIE4lxfDRG8kUyxEY4nke', 'Khách Quét QR Tại Bàn', '0909888777', 'CUSTOMER');

-- 3. BÀN ĂN & TỌA ĐỘ 2D
INSERT INTO tables (area_id, table_number, capacity, coord_x, coord_y, status, qr_code_token) VALUES
-- Sảnh Hoàng Gia
(1, 'HG-01', 2, 50, 100, 'AVAILABLE', 'qr-token-hg-01'),
(1, 'HG-02', 2, 150, 100, 'AVAILABLE', 'qr-token-hg-02'),
(1, 'HG-03', 2, 250, 100, 'DIRTY', 'qr-token-hg-03'),
(1, 'HG-04', 4, 350, 100, 'AVAILABLE', 'qr-token-hg-04'),
(1, 'HG-05', 4, 100, 250, 'OCCUPIED', 'qr-token-hg-05'),
(1, 'HG-06', 4, 250, 250, 'RESERVED', 'qr-token-hg-06'),

-- Sân Vườn Ngoài Trời
(2, 'SV-01', 6, 50, 100, 'AVAILABLE', 'qr-token-sv-01'),
(2, 'SV-02', 4, 150, 100, 'AVAILABLE', 'qr-token-sv-02'),
(2, 'SV-03', 6, 250, 100, 'DIRTY', 'qr-token-sv-03'),

-- Phòng VIP Royal
(3, 'VIP-01', 4, 100, 100, 'AVAILABLE', 'qr-token-vip-01'),
(3, 'VIP-02', 6, 250, 100, 'RESERVED', 'qr-token-vip-02'),
(3, 'VIP-03', 8, 400, 100, 'AVAILABLE', 'qr-token-vip-03');

-- 4. DANH MỤC THỰC ĐƠN
INSERT INTO menu_categories (name, slug, display_order) VALUES
('Set Menu Trứ Danh', 'set-menu-tru-danh', 1),
('Món Khai Vị', 'mon-khai-vi', 2),
('Món Chính Đương Đại', 'mon-chinh-duong-dai', 3),
('Hầm Rượu Vang & Đồ Uống', 'ham-ruou-vang-do-uong', 4);

-- 5. MÓN ĂN & TRẠM CHẾ BIẾN KDS
INSERT INTO menu_items (category_id, name, description, price, image_url, station, prep_time_minutes) VALUES
(1, 'Khởi Set Menu (Cá chẽm sốt khế & Vị đồng quê)', 'Set menu 5 món tinh tế lấy cảm hứng từ mùa vụ đồng bằng.', 790000, '/assets/plated_seabass.jpg', 'HOT_KITCHEN', 20),
(1, 'Giao Set Menu (Bò Wagyu Úc nướng than hồng)', 'Bò Wagyu kết hợp gia vị rừng Tây Bắc và sốt nấm Truffle đen.', 950000, '/assets/wagyu_dish.jpg', 'HOT_KITCHEN', 25),
(1, 'Thịnh Set Menu (Tôm hùm Alaska & Bào ngư)', 'Đại tiệc hải vị đỉnh cao dành cho các buổi tiệc trọng đại.', 1250000, '/assets/rice_terrace_hero.jpg', 'HOT_KITCHEN', 30),
(2, 'Gỏi Ngó Sen Tai Heo Giòn', 'Ngó sen tươi giòn làng Trà Quế, tai heo giòn sần sật.', 185000, '/assets/plated_seabass.jpg', 'COLD_KITCHEN', 10),
(2, 'Súp Bào Ngư Nấm Đông Cô Thượng Hạng', 'Nước dùng hầm 12 giờ, bào ngư tươi kèm nấm đông cô Nhật Bản.', 350000, '/assets/hero_ambience.jpg', 'HOT_KITCHEN', 15),
(3, 'Thăn Bò Wagyu Úc Truffle Đen', '250g Wagyu thượng hạng vân mỡ cẩm thạch A5, nướng chín vừa tái.', 1250000, '/assets/wagyu_dish.jpg', 'HOT_KITCHEN', 20),
(3, 'Tôm Hùm Alaska Đút Lò Phô Mai Pháp', 'Tôm tươi sống đút lò cùng phô mai Gruyère & Mozzarella.', 980000, '/assets/plated_seabass.jpg', 'HOT_KITCHEN', 25),
(4, 'Château Margaux Grand Cru 2018', 'Vang đỏ Bordeaux hảo hạng từ Pháp, hương hoa mọng và gỗ sồi.', 2450000, '/assets/vip_dining.jpg', 'BAR', 5),
(4, 'Sommelier Wine Pairing (4 Glasses)', 'Tuyển tập 4 ly rượu vang phối hợp đồng điệu với từng món.', 650000, '/assets/vip_dining.jpg', 'BAR', 5);

-- 6. THAM SỐ CẤU HÌNH HỆ THỐNG MẶC ĐỊNH (UC21)
INSERT INTO system_settings (key, value, description, updated_by) VALUES
('DEPOSIT_AMOUNT', '500000', 'Số tiền cọc mặc định (VNĐ) cho đoàn >= 6 khách hoặc phòng VIP', 1),
('DEPOSIT_MIN_GUESTS', '6', 'Số lượng khách tối thiểu bắt buộc đặt cọc', 1),
('DEPOSIT_PAYMENT_TIMEOUT_MIN', '30', 'Thời gian tối đa chờ thanh toán cọc VietQR (phút)', 1),
('AI_ALLOCATION_LEAD_MIN', '60', 'Số phút trước giờ hẹn để AI tự động phân bổ bàn', 1),
('NO_SHOW_WARNING_MIN', '15', 'Số phút trễ hẹn trước khi cảnh báo No-Show', 1),
('NO_SHOW_RELEASE_MIN', '20', 'Số phút trễ hẹn tự động phạt cọc và nhả bàn', 1),
('WALKIN_FREE_WINDOW_MIN', '90', 'Khoảng trống tối thiểu (phút) để nhận khách vãng lai', 1),
('VAT_RATE', '0.08', 'Thuế suất VAT mặc định (8%)', 1),
('OTP_MAX_ATTEMPTS', '3', 'Số lần nhập sai Host OTP tối đa trước khi khóa tạm', 1),
('OTP_LOCK_MIN', '15', 'Thời gian khóa tạm (phút) khi nhập sai Host OTP quá số lần quy định', 1);
