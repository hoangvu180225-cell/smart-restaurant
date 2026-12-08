# Ma Trận Truy Vết Yêu Cầu (Requirements Traceability Matrix - RTM)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Bảng Ánh Xạ Toàn Diện Giữa 21 User Stories, 21 Ca Sử Dụng, Giao Diện, API & 14 Bộ Tiêu Chí Nghiệm Thu  

---

| User Story | Giai Đoạn | Ca Sử Dụng (Use Case) | Màn Hình Giao Diện | Thành Phần Backend / Worker | API Endpoint (`/api/v1`) | Bảng CSDL / Trigger | Tiêu Chí Nghiệm Thu |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **US01** | GĐ2 | **UC01:** Chatbot AI tư vấn | Widget Chatbot AI (Web 1-Page) | `chatbotController`, `AiRecommendationService` | `POST /chatbot/messages` | `menu_items`, `areas`, `reservations` | AC-01 (KB1) |
| **US02** | GĐ1 (xếp bàn thủ công) | **UC02:** Đặt bàn & Vị trí ưu tiên | Form Đặt Bàn Khách Hàng | `reservationController` | `POST /reservations` | `reservations`, `areas` | AC-01 (KB2) |
| **US03** | GĐ2 | **UC03:** Cọc tự động VietQR | Modal Cọc VietQR & Vé Điện Tử | `reservationController`, `DepositService`, `paymentController` (webhook) | `POST /reservations`, `POST /payments/webhook` | `reservations` | AC-02 (KB1) |
| **US04** | GĐ2 | **UC04:** AI Phân bổ bàn tự động | AI Allocation Monitor (Manager Console) | `workers/aiTableAllocator.js`, `SmsNotificationService` | `PATCH /reservations/{id}/allocate` (ghi đè) | `reservations`, `tables` | AC-02 (KB2) |
| **US05** | GĐ1 | **UC05:** Quét QR xem Menu & Order List | Web Dine-in (Quét QR Bàn) | `sessionController` | `GET /sessions/current`, `POST /sessions/check-in` | `tables`, `table_sessions`, `invoices`, `menu_items`, `order_items` | AC-03 (KB1, KB3) |
| **US06** | GĐ1 | **UC06:** Khách vãng lai Check-in | Giao diện Check-in bàn AVAILABLE | `sessionController` | `POST /sessions/walk-in` | `tables`, `table_sessions`, `reservations` | AC-04 |
| **US07** | GĐ1 (Redis: GĐ2) | **UC07:** Giỏ hàng nhóm thời gian thực | Phòng Giỏ Hàng Nhóm (Group Cart) | `sockets/cartGateway.js`, `GroupCartService` (Redis) | Socket.io `add_cart_item` / `cart_updated` | `table_sessions` | AC-09 |
| **US08** | GĐ1 | **UC08:** Host chốt đơn bằng OTP | Modal Xác Thực Host OTP & Gửi Bếp | `orderController`, `middlewares/otpValidator` | `POST /orders/submit` | `orders`, `order_items`, `invoices` (cộng dồn) | AC-03 (KB2, KB4) |
| **US09** | GĐ1 | **UC09:** KDS Bếp 1-chạm | Màn hình Trạm Bếp KDS | `kdsController`, `KdsStationDispatcher` | `GET /kds/items`, `PATCH /kds/items/{id}/status` | `order_items`, `menu_items` | AC-05 |
| **US10** | GĐ1 | **UC10:** Khách tự hủy món PENDING | Danh Sách Món Đang Chờ Tại Bàn | `orderController`, Trigger 1 & 2 | `POST /orders/items/{id}/cancel` | `order_items`, `audit_logs` | AC-05 (KB1, KB2) |
| **US11** | GĐ1 | **UC11:** Gọi nhân viên hủy món COOKING | Modal Hỗ Trợ Hủy Món & Staff App | `serviceCallController`, `orderController`, Trigger 1 & 2 | `POST /service-calls`, `POST /orders/items/{id}/staff-cancel` | `service_calls`, `order_items`, `audit_logs` | AC-05 (KB3) |
| **US12** | GĐ1 | **UC12:** Chuông gọi phục vụ thông minh | Menu Chuông Gọi (Khăn, Đá, Gia Vị) | `serviceCallController` | `POST /service-calls`, `GET`/`PATCH /service-calls` | `service_calls` | AC-06 |
| **US13** | GĐ1 (cọc = 0) | **UC13:** Pay-at-table trừ 100% cọc | Màn hình Pre-Bill & VietQR Động | `paymentController`, `PayAtTableService`, Trigger 4 | `GET /invoices/preview/{sessionId}`, `POST /invoices/checkout`, `POST /invoices/reopen`, `POST /payments/webhook` | `invoices` (hóa đơn chung của phiên), `table_sessions`, `orders`, `tables` | AC-07 |
| **US14** | GĐ1 | **UC14:** Dọn dẹp bàn DIRTY | Staff Concierge: Danh Sách Bàn Cần Dọn | `floorMapController`, `TableStateMachineService` | `POST /tables/{id}/clean` | `tables` | AC-10 (KB2, KB3) |
| **US15** | GĐ2 | **UC15:** Xử lý No-Show & Nhả bàn | Không có UI (Cron mỗi phút) | `workers/noShowReleaser.js`, `SecurityAuditService` | — | `reservations`, `tables`, `audit_logs` | AC-08 |
| **US16** | GĐ1 | **UC16:** Sơ đồ bàn 2D thời gian thực | Sơ Đồ Mặt Bằng Sàn 2D | `floorMapController` | `GET /tables`, Socket.io `table_status_changed` | `tables`, `table_sessions` | AC-10 (KB1) |
| **US17** | GĐ1 | **UC17:** Quản lý Menu & Bật/Tắt hết hàng | Màn hình Quản Lý Menu / Nút Hết Món trên KDS | `menuController` | `GET /menu`, `POST`/`PUT /menu/items`, `PATCH /menu/items/{id}/availability` | `menu_items`, `menu_categories` | AC-11 |
| **US18** | GĐ2 | **UC18:** Dashboard KPI & Tự động hóa | Dashboard Điều Hành Doanh Thu | `dashboardController` | `GET /dashboard/kpi` | `invoices`, `orders`, `order_items`, `reservations` | AC-12 |
| **US19** | GĐ1 | **UC19:** Tự động ghi Audit Log | Không có UI (Chạy ngầm CSDL) | Trigger 2 & 3, `SecurityAuditService` | — | `audit_logs` | AC-13 (KB1, KB2) |
| **US20** | GĐ2 | **UC20:** Tra cứu & Đối soát kiểm toán | Màn hình Tra Cứu Audit Log | `auditController` | `GET /audit/logs` | `audit_logs` | AC-13 (KB3) |
| **US21** | GĐ1 (cấu hình tham số: GĐ2) | **UC21:** Phân quyền RBAC & Cấu hình | Bảng Quản Trị Hệ Thống Admin | `authController`, `adminController` | `/auth/*`, `/admin/users`, `/admin/settings` | `users`, `system_settings`, `audit_logs` | AC-14 |

---

**Ghi chú cột Giai Đoạn:** GĐ1 = Giai đoạn 1 (MVP, 15 stories, 35 SP); GĐ2 = Giai đoạn 2 (Mở rộng, 6 stories, 18 SP). Phần trong ngoặc là phạm vi rút gọn của MVP. Xem lộ trình chi tiết tại [09-step-7-readiness.md](../09-step-7-readiness.md).
