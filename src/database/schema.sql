-- =============================================================================
-- SMARTRESTAURANT — DATABASE SCHEMA (PostgreSQL 16)
-- Synchronized with docs/DATABASE.md (11 ENUM types, 14 tables)
-- =============================================================================

-- =============================================================================
-- 1. 11 KIỂU ENUM TYPES CHUẨN HÓA
-- =============================================================================

-- 1. Phân quyền người dùng & nhân sự
CREATE TYPE user_role AS ENUM ('ADMIN', 'MANAGER', 'STAFF_CONCIERGE', 'CHEF', 'CUSTOMER');

-- 2. Trạng thái mặt bằng bàn ăn (4 màu sơ đồ sàn 2D)
CREATE TYPE table_status AS ENUM ('AVAILABLE', 'RESERVED', 'OCCUPIED', 'DIRTY');

-- 3. Tiến trình xử lý đơn đặt bàn
CREATE TYPE reservation_status AS ENUM (
    'PENDING',
    'PENDING_ALLOCATION',
    'CONFIRMED',
    'SEATED',
    'COMPLETED',
    'CANCELLED',
    'NO_SHOW'
);

-- 4. Trạng thái cọc tự động qua VietQR
CREATE TYPE deposit_status AS ENUM ('NONE', 'PENDING', 'PAID', 'REFUNDED', 'FORFEITED');

-- 5. Trạng thái phiên ăn tại bàn
CREATE TYPE session_status AS ENUM ('ACTIVE', 'COMPLETED', 'EXPIRED');

-- 6. Trạng thái đơn gọi món tổng
CREATE TYPE order_status AS ENUM ('OPEN', 'PAID', 'CANCELLED');

-- 7. Vòng đời món ăn tại trạm bếp KDS
CREATE TYPE item_status AS ENUM ('PENDING', 'COOKING', 'READY', 'SERVED', 'CANCELLED');

-- 8. Trạm chế biến món ăn
CREATE TYPE kitchen_station AS ENUM ('HOT_KITCHEN', 'COLD_KITCHEN', 'BAR');

-- 9. Phân loại tác nhân kích hoạt hành vi
CREATE TYPE actor_type AS ENUM ('GUEST', 'STAFF', 'AI_SYSTEM');

-- 10. Phân loại yêu cầu chuông gọi phục vụ
CREATE TYPE service_call_type AS ENUM (
    'CANCEL_COOKING_ITEM',
    'EXTRA_ICE_CONDIMENT',
    'CLEAN_TABLE',
    'GENERAL_HELP'
);

-- 11. Trạng thái xử lý chuông gọi phục vụ
CREATE TYPE service_call_status AS ENUM ('PENDING', 'ACKNOWLEDGED', 'RESOLVED');

-- =============================================================================
-- 2. 14 BẢNG DỮ LIỆU QUAN HỆ
-- =============================================================================

-- 3.1 Chi Nhánh Nhà Hàng
CREATE TABLE branches (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3.2 Khu Vực & Phòng Ăn
CREATE TABLE areas (
    id SERIAL PRIMARY KEY,
    branch_id INT NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    surcharge_percent NUMERIC(5,2) DEFAULT 0,
    description TEXT
);

-- 3.3 Bàn Ăn & Mặt Bằng 2D
CREATE TABLE tables (
    id SERIAL PRIMARY KEY,
    area_id INT NOT NULL REFERENCES areas(id) ON DELETE CASCADE,
    table_number VARCHAR(20) NOT NULL UNIQUE,
    capacity INT NOT NULL CHECK (capacity > 0),
    coord_x INT NOT NULL,
    coord_y INT NOT NULL,
    status table_status DEFAULT 'AVAILABLE',
    qr_code_token VARCHAR(64) UNIQUE,
    merged_into_table_id INT REFERENCES tables(id) ON DELETE SET NULL,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3.4 Tài Khoản Nhân Sự & Khách Hàng
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3.5 Danh Mục Thực Đơn
CREATE TABLE menu_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- 3.6 Món Ăn & Đồ Uống
CREATE TABLE menu_items (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES menu_categories(id),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    image_url VARCHAR(255),
    station kitchen_station NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    prep_time_minutes INT DEFAULT 15
);

-- 3.7 Phiếu Đặt Bàn & AI Phân Bổ
CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    booking_code VARCHAR(20) NOT NULL UNIQUE,
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(100),
    guest_count INT NOT NULL CHECK (guest_count > 0),
    reservation_time TIMESTAMP NOT NULL,
    preferred_area_id INT REFERENCES areas(id),
    assigned_table_id INT REFERENCES tables(id),
    host_otp VARCHAR(6) NOT NULL,
    status reservation_status DEFAULT 'PENDING',
    deposit_amount NUMERIC(12,2) DEFAULT 0,
    deposit_status deposit_status DEFAULT 'NONE',
    source VARCHAR(30) DEFAULT 'WEBSITE',
    note TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3.8 Phiên Khách Ngồi Ăn Tại Bàn
CREATE TABLE table_sessions (
    id SERIAL PRIMARY KEY,
    table_id INT NOT NULL REFERENCES tables(id),
    reservation_id INT REFERENCES reservations(id),
    host_phone VARCHAR(20) NOT NULL,
    host_otp VARCHAR(6) NOT NULL,
    status session_status DEFAULT 'ACTIVE',
    is_walkin BOOLEAN DEFAULT FALSE,
    opened_at TIMESTAMP DEFAULT NOW(),
    closed_at TIMESTAMP
);

-- 3.9 Đơn Gọi Món Trong Phiên
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    session_id INT NOT NULL REFERENCES table_sessions(id),
    order_number VARCHAR(30) NOT NULL UNIQUE,
    status order_status DEFAULT 'OPEN',
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3.10 Chi Tiết Món & Vòng Đời KDS
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id INT NOT NULL REFERENCES menu_items(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12,2) NOT NULL,
    item_notes VARCHAR(255),
    item_status item_status DEFAULT 'PENDING',
    cancel_reason TEXT,
    cancelled_by_actor actor_type,
    cancelled_by_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3.11 Chuông Gọi Phục Vụ Thông Minh
CREATE TABLE service_calls (
    id SERIAL PRIMARY KEY,
    session_id INT NOT NULL REFERENCES table_sessions(id),
    table_id INT NOT NULL REFERENCES tables(id),
    call_type service_call_type NOT NULL,
    details TEXT,
    status service_call_status DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT NOW(),
    resolved_by INT REFERENCES users(id),
    resolved_at TIMESTAMP
);

-- 3.12 Hóa Đơn Thanh Toán Tại Bàn (Pay-at-Table)
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    session_id INT NOT NULL UNIQUE REFERENCES table_sessions(id),
    invoice_number VARCHAR(30) NOT NULL UNIQUE,
    subtotal NUMERIC(12,2) NOT NULL DEFAULT 0,
    surcharge_amount NUMERIC(12,2) DEFAULT 0,
    vat_rate NUMERIC(4,2) DEFAULT 0.08,
    vat_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    deposit_deducted NUMERIC(12,2) DEFAULT 0,
    total_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    payment_method VARCHAR(20) DEFAULT 'VIETQR',
    payment_status VARCHAR(20) DEFAULT 'OPEN',
    vietqr_reference VARCHAR(100),
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 3.13 Nhật Ký Kiểm Toán Bất Biến
CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    action VARCHAR(50) NOT NULL,
    actor_type actor_type NOT NULL,
    actor_id VARCHAR(50) NOT NULL,
    session_id INT REFERENCES table_sessions(id),
    old_values JSONB,
    new_values JSONB,
    reason TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3.14 Tham Số Cấu Hình Vận Hành (UC21)
CREATE TABLE system_settings (
    key VARCHAR(50) PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_by INT REFERENCES users(id),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================================================
-- 3. INDEXES HIỆU NĂNG
-- =============================================================================
CREATE INDEX idx_tables_area_status ON tables(area_id, status);
CREATE INDEX idx_reservations_time_status ON reservations(reservation_time, status);
CREATE INDEX idx_table_sessions_table_status ON table_sessions(table_id, status);
CREATE INDEX idx_orders_session_id ON orders(session_id);
CREATE INDEX idx_order_items_order_status ON order_items(order_id, item_status);
CREATE INDEX idx_service_calls_status ON service_calls(status, created_at);
CREATE INDEX idx_audit_logs_session_action ON audit_logs(session_id, action, created_at);
