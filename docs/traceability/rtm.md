# Ma Trận Truy Vết Yêu Cầu (Requirements Traceability Matrix - RTM)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Bảng Ánh Xạ Toàn Diện Giữa 21 User Stories, 21 Ca Sử Dụng, Giao Diện, API & Tiêu Chí Nghiệm Thu  

---

| User Story | Ca Sử Dụng (Use Case) | Màn Hình Giao Diện | Thành Phần Backend / Worker | Bảng CSDL / Trigger | Tiêu Chí Nghiệm Thu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **US01** | **UC01:** Chatbot AI tư vấn | Widget Chatbot AI (Web 1-Page) | `AiChatbotController`, `RecommendationEngine` | `menu_items`, `areas`, `tables` | AC-01: Chatbot tư vấn món & giờ vắng |
| **US02** | **UC02:** Đặt bàn & Vị trí ưu tiên | Form Đặt Bàn Khách Hàng | `ReservationController`, `AreaPreferenceService` | `reservations`, `areas` | AC-01: Ưu tiên mềm vị trí bàn |
| **US03** | **UC03:** Cọc tự động VietQR | Modal Cọc VietQR & Vé Điện Tử | `DepositEngine`, `VietQrWebhookHandler` | `reservations` | AC-02: Cọc tự động đoàn đông $\ge 6$ / VIP |
| **US04** | **UC04:** AI Phân bổ bàn tự động | Dashboard Giám Sát AI | `AiAllocationWorker`, `SmsNotificationService`| `reservations`, `tables` | AC-02: AI tối ưu xếp chỗ trước 60p & gửi OTP |
| **US05** | **UC05:** Quét QR xem Menu & Order List | Web Dine-in (Quét QR Bàn) | `SessionController`, `MenuQueryService` | `table_sessions`, `tables`, `menu_items` | AC-03: Xem menu & giỏ hàng mở không cần OTP |
| **US06** | **UC06:** Khách vãng lai Check-in | Giao diện Check-in bàn AVAILABLE | `WalkInController`, `SessionManager` | `tables`, `table_sessions` | AC-03: Kích hoạt tức thì bàn trống $\ge 90$p |
| **US07** | **UC07:** Giỏ hàng nhóm thời gian thực | Phòng Giỏ Hàng Nhóm (Group Cart) | `CartWebSocketHandler`, `GroupCartService` | `orders`, `order_items` | AC-04: Đồng bộ giỏ hàng nhóm qua WebSocket |
| **US08** | **UC08:** Host chốt đơn bằng OTP | Modal Xác Thực Host OTP & Gửi Bếp | `OrderSubmissionController`, `OtpValidator` | `orders`, `order_items` | AC-04: Duyệt đơn gửi bếp duy nhất bởi Host OTP |
| **US09** | **UC09:** KDS Bếp 1-chạm | Màn hình Trạm Bếp KDS 1-Chạm | `KitchenKdsController`, `StationDispatcher` | `order_items` | AC-05: 1 chạm chuyển COOKING và READY |
| **US10** | **UC10:** Khách tự hủy món PENDING | Danh Sách Món Đang Chờ Tại Bàn | `CustomerOrderController`, CSDL Trigger | `order_items`, `audit_logs` | AC-05: Khách tự hủy món PENDING trực tiếp |
| **US11** | **UC11:** Gọi nhân viên hủy món COOKING | Modal Hỗ Trợ Hủy Món & Lý Do | `ServiceCallController`, `StaffWebSocket` | `order_items`, `audit_logs` | AC-06: Khóa tự hủy, yêu cầu nhân viên can thiệp |
| **US12** | **UC12:** Chuông gọi phục vụ thông minh | Menu Chuông Gọi (Khăn, Đá, Gia Vị)| `ServiceCallController`, `StaffConciergeApp` | `service_calls` | AC-06: Phân loại chuông gọi, rung Staff App |
| **US13** | **UC13:** Pay-at-table trừ 100% cọc | Màn hình Pre-Bill & VietQR Động | `PaymentController`, `VietQrWebhookHandler` | `invoices`, `orders`, `tables` | AC-07: Khấu trừ 100% cọc, VietQR động & E-bill |
| **US14** | **UC14:** Dọn dẹp bàn DIRTY | Staff Concierge: Danh Sách Bàn | `StaffController`, `TableStateEngine` | `tables`, `audit_logs` | AC-07: Nhân viên xác nhận dọn xong ➔ AVAILABLE |
| **US15** | **UC15:** Xử lý No-Show & Nhả bàn | Bộ Não Xử Lý Nền Cron | `NoShowCronJob`, `DepositPenaltyWorker` | `reservations`, `tables`, `audit_logs` | AC-08: Phạt 100% cọc sau 20p trễ & nhả bàn |
| **US16** | **UC16:** Sơ đồ bàn 2D thời gian thực | Sơ Đồ Mặt Bằng Sàn 2D | `FloorMapController`, `FloorMapWebSocket` | `tables`, `table_sessions` | AC-08: Giám sát 4 màu trạng thái thời gian thực |
| **US17** | **UC17:** Quản lý Menu & Bật/Tắt hết hàng| Màn hình Quản Lý Menu 1 Chạm | `MenuManagementController` | `menu_items` | AC-05: Tắt/bật món hết nguyên liệu tức thì |
| **US18** | **UC18:** Dashboard KPI & Tự động hóa | Dashboard Điều Hành Doanh Thu | `DashboardController`, `AnalyticsEngine` | Toàn bộ 13 bảng | AC-08: Báo cáo doanh thu & tỷ lệ tự phục vụ |
| **US19** | **UC19:** Trigger CSDL ghi Audit Log | Không có UI (Chạy ngầm CSDL) | PostgreSQL Triggers (`audit_trigger`) | `audit_logs` | AC-09: Tự động ghi vết kiểm toán bất biến |
| **US20** | **UC20:** Tra cứu & Đối soát kiểm toán | Màn hình Tra Cứu Audit Log | `AuditController`, `SecurityAuditService` | `audit_logs` | AC-09: Lọc dữ liệu snapshot JSONB trước/sau |
| **US21** | **UC21:** Phân quyền RBAC & Cấu hình AI| Bảng Quản Trị Hệ Thống Admin | `AdminSettingsController`, `RbacService` | `users`, `system_configs` | AC-01: Phân quyền 5 vai trò & ngưỡng tham số |
