# DATABASE.md — Đặc Tả Cơ Sở Dữ Liệu Tự Động Hóa (PostgreSQL 16)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Từ Điển Dữ Liệu 14 Bảng Chuẩn Hóa, Sơ Đồ ERD, 11 Kiểu ENUMs & 4 Triggers Kiểm Toán Bất Biến  

---

## 1. Sơ Đồ Quan Hệ Thực Thể Toàn Diện (ER Mermaid Diagram)

```mermaid
erDiagram
    branches ||--o{ areas : "has"
    branches ||--o{ users : "employs"
    areas ||--o{ tables : "locates"
    areas ||--o{ reservations : "preferred_in"
    tables ||--o{ reservations : "ai_allocated_to"
    tables ||--o{ table_sessions : "hosts"
    reservations ||--o| table_sessions : "activates"
    table_sessions ||--o{ orders : "creates"
    table_sessions ||--o{ service_calls : "triggers"
    menu_categories ||--o{ menu_items : "groups"
    orders ||--o{ order_items : "contains"
    menu_items ||--o{ order_items : "item_details"
    table_sessions ||--o| invoices : "settled_by"
    table_sessions ||--o{ audit_logs : "audits_session"
    users ||--o{ service_calls : "resolves"
    users ||--o{ system_settings : "updates"
```

---

## 2. Danh Sách 11 Kiểu ENUM Types Chuẩn Hóa

```sql
-- 1. Phân quyền người dùng & nhân sự
CREATE TYPE user_role AS ENUM ('ADMIN', 'MANAGER', 'STAFF_CONCIERGE', 'CHEF', 'CUSTOMER');

-- 2. Trạng thái mặt bằng bàn ăn (4 màu sơ đồ sàn 2D)
CREATE TYPE table_status AS ENUM ('AVAILABLE', 'RESERVED', 'OCCUPIED', 'DIRTY');

-- 3. Tiến trình xử lý đơn đặt bàn
-- PENDING: chờ nộp cọc (chỉ đơn cần cọc) | PENDING_ALLOCATION: đã cọc hoặc miễn cọc, chờ AI xếp bàn
-- CONFIRMED: AI đã gán bàn (T-60 phút) | SEATED: chủ bàn đã check-in bằng Host OTP | COMPLETED: đã thanh toán
CREATE TYPE reservation_status AS ENUM ('PENDING', 'PENDING_ALLOCATION', 'CONFIRMED', 'SEATED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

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
CREATE TYPE service_call_type AS ENUM ('CANCEL_COOKING_ITEM', 'EXTRA_ICE_CONDIMENT', 'CLEAN_TABLE', 'GENERAL_HELP');

-- 11. Trạng thái xử lý chuông gọi phục vụ
CREATE TYPE service_call_status AS ENUM ('PENDING', 'ACKNOWLEDGED', 'RESOLVED');
```

---

## 3. Từ Điển Dữ Liệu 14 Bảng Chi Tiết (Data Dictionary)

### 3.1 Bảng `branches` (Chi Nhánh Nhà Hàng)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh chi nhánh. |
| `name` | VARCHAR(100) | NOT NULL | Tên nhà hàng / chi nhánh. |
| `address` | VARCHAR(255) | NOT NULL | Địa chỉ hoạt động. |
| `phone` | VARCHAR(20) | NOT NULL | Số điện thoại liên hệ. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Thời gian khởi tạo bản ghi. |

### 3.2 Bảng `areas` (Khu Vực & Phòng Ăn)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh khu vực. |
| `branch_id` | INT | NOT NULL, FK `branches(id)` | Thuộc chi nhánh nào. |
| `name` | VARCHAR(100) | NOT NULL | Tên khu vực (`Sảnh Chính`, `Sân Vườn`, `Phòng VIP Royal`). |
| `code` | VARCHAR(50) | NOT NULL, UNIQUE | Mã định danh (`MAIN_HALL`, `TERRACE`, `VIP_ROYAL`). |
| `surcharge_percent` | NUMERIC(5,2) | DEFAULT 0 | Tỷ lệ phụ thu dịch vụ (ví dụ: VIP phụ thu 10%). |
| `description` | TEXT | NULL | Mô tả không gian, cảnh quan. |

### 3.3 Bảng `tables` (Bàn Ăn & Mặt Bằng 2D)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh bàn ăn. |
| `area_id` | INT | NOT NULL, FK `areas(id)` | Khu vực phòng ăn chứa bàn. |
| `table_number` | VARCHAR(20) | NOT NULL, UNIQUE | Số hiệu bàn (ví dụ: `T-01`, `VIP-01`). |
| `capacity` | INT | NOT NULL, CHECK > 0 | Sức chứa tối đa (2, 4, 6, 8, 12 chỗ). |
| `coord_x`, `coord_y` | INT | NOT NULL | Tọa độ trên bản vẽ mặt bằng 2D. |
| `status` | table_status | DEFAULT 'AVAILABLE' | Trạng thái: 🟢 `AVAILABLE`, 🟡 `RESERVED`, 🔴 `OCCUPIED`, ⚫ `DIRTY`. |
| `qr_code_token` | VARCHAR(64) | UNIQUE | Token bảo mật gắn cố định vào mã QR tại bàn. |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Thời gian cập nhật trạng thái gần nhất. |

### 3.4 Bảng `users` (Tài Khoản Nhân Sự & Khách Hàng)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh người dùng. |
| `branch_id` | INT | NULL, FK `branches(id)` | Chi nhánh làm việc (đối với nhân sự). |
| `username` | VARCHAR(50) | NOT NULL, UNIQUE | Tên đăng nhập. |
| `password_hash` | VARCHAR(255) | NOT NULL | Mật khẩu mã hóa BCrypt. |
| `full_name` | VARCHAR(100) | NOT NULL | Họ và tên. |
| `phone` | VARCHAR(20) | NULL | Số điện thoại liên lạc. |
| `role` | user_role | NOT NULL | Quyền hạn: `ADMIN`, `MANAGER`, `STAFF_CONCIERGE`, `CHEF`, `CUSTOMER`. |
| `is_active` | BOOLEAN | DEFAULT TRUE | Trạng thái hoạt động của tài khoản. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Ngày tạo tài khoản. |

### 3.5 Bảng `menu_categories` (Danh Mục Thực Đơn)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh danh mục. |
| `name` | VARCHAR(100) | NOT NULL | Tên danh mục (`Khai Vị`, `Món Chính Wagyu`, `Tráng Miệng`, `Đồ Uống`). |
| `slug` | VARCHAR(100) | NOT NULL, UNIQUE | Đường dẫn tĩnh phục vụ SEO & Web URL. |
| `display_order` | INT | DEFAULT 0 | Thứ tự hiển thị trên Menu. |
| `is_active` | BOOLEAN | DEFAULT TRUE | Bật/tắt hiển thị danh mục. |

### 3.6 Bảng `menu_items` (Món Ăn & Đồ Uống)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh món ăn. |
| `category_id` | INT | NOT NULL, FK `menu_categories(id)`| Danh mục món. |
| `name` | VARCHAR(150) | NOT NULL | Tên món ăn. |
| `description` | TEXT | NULL | Mô tả nguyên liệu, hương vị. |
| `price` | NUMERIC(12,2) | NOT NULL, CHECK >= 0 | Đơn giá niêm yết. |
| `image_url` | VARCHAR(255) | NULL | Ảnh chụp món ăn chất lượng cao. |
| `station` | kitchen_station| NOT NULL | Trạm chế biến: `HOT_KITCHEN`, `COLD_KITCHEN`, `BAR`. |
| `is_available` | BOOLEAN | DEFAULT TRUE | Cờ báo còn/hết món (Đầu bếp tắt 1 chạm khi hết hàng). |
| `prep_time_minutes`| INT | DEFAULT 15 | Thời gian chuẩn bị trung bình. |

### 3.7 Bảng `reservations` (Phiếu Đặt Bàn & AI Phân Bổ)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh đơn đặt bàn. |
| `booking_code` | VARCHAR(20) | NOT NULL, UNIQUE | Mã đặt chỗ công khai (ví dụ: `BK-8921`). |
| `customer_name` | VARCHAR(100) | NOT NULL | Tên người đặt bàn. |
| `customer_phone` | VARCHAR(20) | NOT NULL | Số điện thoại liên hệ nhận SMS. |
| `customer_email` | VARCHAR(100) | NULL | Email nhận vé điện tử và e-receipt. |
| `guest_count` | INT | NOT NULL, CHECK > 0 | Số lượng khách tham gia. |
| `reservation_time` | TIMESTAMP | NOT NULL | Giờ hẹn dùng bữa. |
| `preferred_area_id`| INT | NULL, FK `areas(id)` | Vị trí ưu tiên mềm (Soft Preference) do khách chọn. |
| `assigned_table_id`| INT | NULL, FK `tables(id)` | Mã bàn do AI tự động gán trước 60 phút. |
| `host_otp` | VARCHAR(6) | NOT NULL | Mã Host OTP 4 số, sinh ngay khi tạo phiếu và hiển thị trên vé điện tử; gửi lại qua SMS kèm mã bàn khi AI chốt bàn (T-60). |
| `status` | reservation_status | DEFAULT 'PENDING' | Tiến trình: `PENDING` → `PENDING_ALLOCATION` → `CONFIRMED` → `SEATED` → `COMPLETED`; nhánh ngoại lệ `CANCELLED`, `NO_SHOW`. Đơn miễn cọc được tạo thẳng ở `PENDING_ALLOCATION`. |
| `deposit_amount` | NUMERIC(12,2) | DEFAULT 0 | Tiền cọc yêu cầu ($500.000\text{ ₫}$ nếu $\ge 6$ người hoặc phòng VIP; các trường hợp khác bằng 0). |
| `deposit_status` | deposit_status | DEFAULT 'NONE' | Trạng thái cọc: `NONE`, `PENDING`, `PAID`, `REFUNDED`, `FORFEITED`. |
| `note` | TEXT | NULL | Ghi chú của khách (sinh nhật, trang trí, dị ứng...). |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Thời gian gửi phiếu đặt bàn. |

### 3.8 Bảng `table_sessions` (Phiên Khách Ngồi Ăn Tại Bàn)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh phiên bàn. |
| `table_id` | INT | NOT NULL, FK `tables(id)` | Bàn ăn đang mở phiên. |
| `reservation_id` | INT | NULL, FK `reservations(id)` | Phiếu đặt bàn trước (NULL nếu khách vãng lai). |
| `host_phone` | VARCHAR(20) | NOT NULL | Số điện thoại của người chủ bàn (Host). |
| `host_otp` | VARCHAR(6) | NOT NULL | Mã Host OTP 4 số dùng để chốt đơn gửi bếp (sao chép từ `reservations.host_otp`, hoặc sinh mới khi khách vãng lai mở phiên). |
| `status` | session_status | DEFAULT 'ACTIVE' | Trạng thái: `ACTIVE`, `COMPLETED`, `EXPIRED`. |
| `is_walkin` | BOOLEAN | DEFAULT FALSE | Đánh dấu khách vãng lai check-in trực tiếp. |
| `opened_at` | TIMESTAMP | DEFAULT NOW() | Thời điểm mở phiên (quét QR thành công). |
| `closed_at` | TIMESTAMP | NULL | Thời điểm đóng phiên (hoàn tất thanh toán). |

### 3.9 Bảng `orders` (Đơn Gọi Món Trong Phiên)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh đơn hàng. |
| `session_id` | INT | NOT NULL, FK `table_sessions(id)`| Thuộc phiên bàn nào. |
| `order_number` | VARCHAR(30) | NOT NULL, UNIQUE | Mã đợt gọi món (ví dụ: `ORD-T04-01`). |
| `status` | order_status | DEFAULT 'OPEN' | Trạng thái: `OPEN`, `PAID`, `CANCELLED`. |
| `notes` | TEXT | NULL | Ghi chú chung của toàn đơn. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Thời điểm Host chốt gửi bếp. |

### 3.10 Bảng `order_items` (Chi Tiết Món & Vòng Đời KDS)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh đĩa món. |
| `order_id` | INT | NOT NULL, FK `orders(id)` | Thuộc đợt gọi món nào. |
| `menu_item_id` | INT | NOT NULL, FK `menu_items(id)` | Món ăn được chọn. |
| `quantity` | INT | NOT NULL, CHECK > 0 | Số lượng xuất ăn. |
| `unit_price` | NUMERIC(12,2) | NOT NULL | Đơn giá tại thời điểm chốt đơn. |
| `item_notes` | VARCHAR(255) | NULL | Ghi chú khẩu vị (`Ít cay`, `Không hành`, `Dị ứng hạt`). |
| `item_status` | item_status | DEFAULT 'PENDING' | Vòng đời KDS: `PENDING`, `COOKING`, `READY`, `SERVED`, `CANCELLED`. |
| `cancel_reason` | TEXT | NULL | Lý do hủy món (bắt buộc nhập khi hủy). |
| `cancelled_by_actor`| actor_type | NULL | Tác nhân hủy: `GUEST` (tự hủy PENDING) hoặc `STAFF` (can thiệp COOKING). |
| `cancelled_by_id` | VARCHAR(50) | NULL | ID nhân viên (nếu do Staff hủy) hoặc Phone của Guest. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Thời gian phát sinh món. |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Thời gian thay đổi trạng thái gần nhất. |

### 3.11 Bảng `service_calls` (Chuông Gọi Phục Vụ Thông Minh)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh yêu cầu phục vụ. |
| `session_id` | INT | NOT NULL, FK `table_sessions(id)`| Phiên bàn gửi yêu cầu. |
| `table_id` | INT | NOT NULL, FK `tables(id)` | Bàn phát sinh yêu cầu. |
| `call_type` | service_call_type | NOT NULL | Loại chuông: Hủy món đang nấu, thêm đá/khăn, dọn dẹp, trợ giúp khác. |
| `details` | TEXT | NULL | Chi tiết ghi chú (ví dụ: "Bàn cần hỗ trợ đổi món Bò Wagyu A5"). |
| `status` | service_call_status | DEFAULT 'PENDING' | Trạng thái: `PENDING`, `ACKNOWLEDGED`, `RESOLVED`. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Thời gian bấm chuông trên Web. |
| `resolved_by` | INT | NULL, FK `users(id)` | Nhân viên sàn đã tiếp nhận và giải quyết. |
| `resolved_at` | TIMESTAMP | NULL | Thời gian đóng yêu cầu. |

### 3.12 Bảng `invoices` (Hóa Đơn Thanh Toán Tại Bàn - Pay-at-Table)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh hóa đơn. |
| `session_id` | INT | NOT NULL, UNIQUE, FK `table_sessions(id)`| Phiên bàn sở hữu hóa đơn. **Mỗi phiên đúng 1 hóa đơn chung**, được mở ngay khi chủ bàn nhập Host OTP (hoặc khách vãng lai mở phiên); mỗi lần gửi bếp cộng dồn vào hóa đơn này. |
| `invoice_number` | VARCHAR(30) | NOT NULL, UNIQUE | Mã số hóa đơn điện tử (ví dụ: `INV-20261103-004`). |
| `subtotal` | NUMERIC(12,2) | NOT NULL, DEFAULT 0 | Tổng tiền các món đã gửi bếp của mọi đợt gọi món trong phiên (không tính món `CANCELLED`). Được `InvoiceService.recalculate()` tính lại trong cùng transaction mỗi khi gửi bếp hoặc hủy món. |
| `surcharge_amount` | NUMERIC(12,2) | DEFAULT 0 | Phụ thu phòng VIP: $Subtotal \times surcharge\_percent$ của khu vực. |
| `vat_rate` | NUMERIC(4,2) | DEFAULT 0.08 | Thuế suất VAT (8%). |
| `vat_amount` | NUMERIC(12,2) | NOT NULL | Tiền thuế VAT: $(Subtotal + Surcharge) \times vat\_rate$, tính trên giá trị đầy đủ trước khi trừ cọc. |
| `deposit_deducted` | NUMERIC(12,2) | DEFAULT 0 | Số tiền cọc được khấu trừ 100%, sao chép từ `reservations.deposit_amount` lúc mở hóa đơn. |
| `total_amount` | NUMERIC(12,2) | NOT NULL, CHECK >= 0 | Tiền thực trả cuối cùng: $Subtotal + Surcharge + VAT - Deposit$. Nếu cọc lớn hơn số phải trả thì `total_amount = 0`, phần dư do Quản lý xử lý hoàn tiền. |
| `payment_method` | VARCHAR(20) | DEFAULT 'VIETQR' | Phương thức: `VIETQR`, `CASH` (nhân viên thu khi cổng QR lỗi), `CARD`. |
| `payment_status` | VARCHAR(20) | DEFAULT 'OPEN' | Vòng đời: `OPEN` (đang gọi món, tổng tiền cập nhật liên tục) → `AWAITING_PAYMENT` (chủ bàn bấm thanh toán, khóa gọi thêm, đã sinh VietQR) → `PAID`; `REFUNDED` khi hoàn tiền. Chủ bàn có thể chuyển `AWAITING_PAYMENT` → `OPEN` để gọi thêm (mã VietQR cũ hết hiệu lực). |
| `vietqr_reference` | VARCHAR(100) | NULL | Mã tham chiếu giao dịch chuyển khoản ngân hàng. |
| `paid_at` | TIMESTAMP | NULL | Thời điểm nhận Webhook thanh toán thành công. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Thời điểm mở hóa đơn (chủ bàn check-in bằng Host OTP). |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Lần cập nhật tổng tiền gần nhất (gửi bếp / hủy món). |

### 3.13 Bảng `audit_logs` (Nhật Ký Kiểm Toán Bất Biến)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PRIMARY KEY | Định danh bản ghi kiểm toán. |
| `action` | VARCHAR(50) | NOT NULL | Hành vi nhạy cảm: `CANCEL_ITEM_PENDING`, `CANCEL_ITEM_COOKING` (Trigger ghi); `PAY_AT_TABLE`, `NO_SHOW_FORFEIT`, `DEPOSIT_REFUND`, `TABLE_TRANSFER`, `CONFIG_CHANGE` (`SecurityAuditService` ghi ở tầng ứng dụng). |
| `actor_type` | actor_type | NOT NULL | Phân loại tác nhân: `GUEST`, `STAFF`, `AI_SYSTEM`. |
| `actor_id` | VARCHAR(50) | NOT NULL | ID định danh tác nhân thực hiện (Mã nhân viên / Phone khách). |
| `session_id` | INT | NULL, FK `table_sessions(id)` | Liên kết phiên bàn phát sinh hành vi (NULL với sự kiện ngoài phiên, ví dụ No-Show). |
| `old_values` | JSONB | NULL | Trạng thái dữ liệu trước khi thay đổi (Snapshot JSONB). |
| `new_values` | JSONB | NULL | Trạng thái dữ liệu sau khi thay đổi (Snapshot JSONB). |
| `reason` | TEXT | NOT NULL | Lý do bắt buộc giải trình cho thao tác nghiệp vụ. |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Dấu thời gian bất biến của hệ thống. |

> **Nguồn ghi log:** Hủy món được Trigger 2 ghi tự động. Các sự kiện không gắn với `order_items` (phạt cọc No-Show, hoàn cọc, chuyển bàn, thanh toán, đổi cấu hình) được `SecurityAuditService` `INSERT` trong cùng transaction nghiệp vụ. Bản ghi từ cả hai nguồn đều được Trigger 3 bảo vệ bất biến.

### 3.14 Bảng `system_settings` (Tham Số Cấu Hình Vận Hành — UC21)
| Cột | Kiểu Dữ Liệu | Ràng Buộc | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- | :--- |
| `key` | VARCHAR(50) | PRIMARY KEY | Tên tham số: `DEPOSIT_AMOUNT`, `DEPOSIT_MIN_GUESTS`, `DEPOSIT_PAYMENT_TIMEOUT_MIN`, `AI_ALLOCATION_LEAD_MIN`, `NO_SHOW_WARNING_MIN`, `NO_SHOW_RELEASE_MIN`, `WALKIN_FREE_WINDOW_MIN`, `VAT_RATE`, `OTP_MAX_ATTEMPTS`, `OTP_LOCK_MIN`. |
| `value` | VARCHAR(100) | NOT NULL | Giá trị hiện hành (mặc định lần lượt: `500000`, `6`, `30`, `60`, `15`, `20`, `90`, `0.08`, `3`, `15`). |
| `description` | TEXT | NULL | Mô tả ý nghĩa tham số. |
| `updated_by` | INT | NULL, FK `users(id)` | Admin thay đổi gần nhất (mỗi lần đổi ghi `CONFIG_CHANGE` vào `audit_logs`). |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Thời điểm cập nhật. |

---

## 4. Bộ 4 Database Triggers Tự Động Hóa (PostgreSQL 16)

### 4.1 Trigger 1: Kiểm Soát Quyền Hạn Hủy Món (`trg_check_item_cancellation`)
Chặn thực khách tự hủy món đã chuyển sang `COOKING`, chặn mọi thao tác hủy món đã `READY`/`SERVED`, và bắt buộc có tác nhân và lý do hủy:

```sql
CREATE OR REPLACE FUNCTION fn_check_item_cancellation_permission()
RETURNS TRIGGER AS $$
BEGIN
    -- Chỉ can thiệp khi trạng thái chuyển sang CANCELLED
    IF NEW.item_status = 'CANCELLED' AND OLD.item_status != 'CANCELLED' THEN
        -- Món đã nấu xong (READY) hoặc đã lên bàn (SERVED): không ai được hủy
        IF OLD.item_status IN ('READY', 'SERVED') THEN
            RAISE EXCEPTION 'Món ăn đã hoàn tất (READY/SERVED), không thể hủy.'
                USING ERRCODE = '45004';
        END IF;

        -- Bắt buộc khai báo tác nhân hủy (NULL sẽ lọt qua phép so sánh != nếu không chặn)
        IF NEW.cancelled_by_actor IS NULL THEN
            RAISE EXCEPTION 'Thao tác hủy món bắt buộc khai báo cancelled_by_actor (GUEST/STAFF).'
                USING ERRCODE = '45005';
        END IF;

        -- Món đang nấu (COOKING), chỉ duy nhất STAFF mới được quyền can thiệp hủy
        IF OLD.item_status = 'COOKING' AND NEW.cancelled_by_actor <> 'STAFF' THEN
            RAISE EXCEPTION 'Món ăn đang trong quá trình chế biến (COOKING). Thực khách không thể tự hủy trực tiếp. Vui lòng gọi nhân viên phục vụ hỗ trợ.'
                USING ERRCODE = '45001';
        END IF;

        -- Bắt buộc phải có lý do hủy món hợp lệ
        IF NEW.cancel_reason IS NULL OR LENGTH(TRIM(NEW.cancel_reason)) = 0 THEN
            RAISE EXCEPTION 'Thao tác hủy món bắt buộc phải cung cấp lý do cụ thể.'
                USING ERRCODE = '45002';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_item_cancellation
BEFORE UPDATE ON order_items
FOR EACH ROW
EXECUTE FUNCTION fn_check_item_cancellation_permission();
```

### 4.2 Trigger 2: Tự Động Ghi Vết Kiểm Toán Hủy Món (`trg_audit_order_item_cancellation`)
Tự động kích hoạt khi có bất kỳ món ăn nào bị hủy, snapshot dữ liệu cũ/mới và ghi vào bảng `audit_logs`:

```sql
CREATE OR REPLACE FUNCTION fn_audit_order_item_cancellation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.item_status = 'CANCELLED' AND OLD.item_status != 'CANCELLED' THEN
        INSERT INTO audit_logs (
            action,
            actor_type,
            actor_id,
            session_id,
            old_values,
            new_values,
            reason,
            created_at
        ) VALUES (
            CASE 
                WHEN OLD.item_status = 'PENDING' THEN 'CANCEL_ITEM_PENDING'
                ELSE 'CANCEL_ITEM_COOKING'
            END,
            NEW.cancelled_by_actor,
            COALESCE(NEW.cancelled_by_id, 'UNKNOWN'),
            (SELECT session_id FROM orders WHERE id = NEW.order_id),
            jsonb_build_object('item_id', OLD.id, 'status', OLD.item_status, 'quantity', OLD.quantity),
            jsonb_build_object('item_id', NEW.id, 'status', NEW.item_status, 'cancel_reason', NEW.cancel_reason),
            NEW.cancel_reason,
            NOW()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_order_item_cancellation
AFTER UPDATE ON order_items
FOR EACH ROW
EXECUTE FUNCTION fn_audit_order_item_cancellation();
```

### 4.3 Trigger 3: Bảo Vệ Tính Bất Biến Của Nhật Ký Kiểm Toán (`trg_enforce_audit_immutability`)
Cấm tuyệt đối mọi thao tác `UPDATE`, `DELETE` và `TRUNCATE` trên bảng `audit_logs` nhằm chống gian lận và xóa vết kiểm toán nội bộ. Khuyến nghị thêm ở tầng quyền: `REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM app_user;`

```sql
CREATE OR REPLACE FUNCTION fn_prevent_audit_log_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Dữ liệu nhật ký kiểm toán (audit_logs) là bất biến. Nghiêm cấm mọi hành vi UPDATE hoặc DELETE!'
        USING ERRCODE = '45003';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_enforce_audit_immutability
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW
EXECUTE FUNCTION fn_prevent_audit_log_modification();

-- TRUNCATE không kích hoạt trigger FOR EACH ROW, cần trigger mức câu lệnh riêng
CREATE TRIGGER trg_enforce_audit_no_truncate
BEFORE TRUNCATE ON audit_logs
FOR EACH STATEMENT
EXECUTE FUNCTION fn_prevent_audit_log_modification();
```

### 4.4 Trigger 4: Tự Động Chuyển Bàn Sang DIRTY Sau Khi Thanh Toán (`trg_table_dirty_after_payment`)
Ngay khi hóa đơn thanh toán tại bàn được xác nhận `PAID` qua VietQR Webhook, trigger chuyển bàn sang `DIRTY`, đóng phiên, đóng các `orders` của phiên và hoàn tất phiếu đặt bàn (nếu có). Việc đẩy thông báo dọn bàn tới Staff App do tầng ứng dụng thực hiện sau khi transaction commit:

```sql
CREATE OR REPLACE FUNCTION fn_set_table_dirty_after_payment()
RETURNS TRIGGER AS $$
DECLARE
    v_table_id INT;
    v_reservation_id INT;
BEGIN
    -- Khi hóa đơn chuyển sang trạng thái PAID
    IF NEW.payment_status = 'PAID' AND (OLD.payment_status IS NULL OR OLD.payment_status != 'PAID') THEN
        -- Tìm mã bàn và phiếu đặt bàn từ session liên kết
        SELECT table_id, reservation_id INTO v_table_id, v_reservation_id
        FROM table_sessions
        WHERE id = NEW.session_id;

        IF v_table_id IS NOT NULL THEN
            -- Chuyển trạng thái bàn sang DIRTY
            UPDATE tables
            SET status = 'DIRTY', updated_at = NOW()
            WHERE id = v_table_id;

            -- Đóng phiên làm việc của bàn
            UPDATE table_sessions
            SET status = 'COMPLETED', closed_at = NOW()
            WHERE id = NEW.session_id;

            -- Đóng toàn bộ các đợt gọi món của phiên
            UPDATE orders
            SET status = 'PAID'
            WHERE session_id = NEW.session_id AND status = 'OPEN';

            -- Hoàn tất phiếu đặt bàn (nếu là khách đặt trước)
            IF v_reservation_id IS NOT NULL THEN
                UPDATE reservations
                SET status = 'COMPLETED'
                WHERE id = v_reservation_id;
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_table_dirty_after_payment
AFTER UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION fn_set_table_dirty_after_payment();
```
