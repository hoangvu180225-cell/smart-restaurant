# 09 — Kế Hoạch Sẵn Sàng Triển Khai (Implementation Readiness)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Tiêu Chuẩn Sẵn Sàng Bắt Đầu Phát Triển & Lộ Trình Triển Khai 2 Giai Đoạn (MVP → Mở Rộng)  

---

## 1. Định Nghĩa Sẵn Sàng Phát Triển (Definition of Ready - DoR)

Trước khi bắt đầu giai đoạn phát triển mã nguồn production, toàn bộ tài liệu và thiết kế kỹ thuật của SmartRestaurant đã thỏa mãn $100\%$ các tiêu chuẩn DoR:

* [x] **Yêu cầu nghiệp vụ & Use Cases:** 21 Ca sử dụng bao phủ trọn vẹn luồng tự động hóa từ AI Chatbot, AI Table Allocation, Scan-to-Order, KDS trạm bếp đến Pay-at-table.
* [x] **Trực quan hóa giao diện & Luồng UX:** Sơ đồ kiến trúc thông tin phân chia rõ ràng 5 phân hệ (Web 1-page khách, Web App gọi món tại bàn, KDS trạm bếp, Staff Concierge, Manager Console).
* [x] **Lược đồ dữ liệu & Database Triggers:** 14 bảng dữ liệu quan hệ (bao gồm `table_sessions`, `service_calls`, `system_settings`), 11 ENUM types, và bộ 4 Trigger PostgreSQL kiểm soát ràng buộc hủy món, tự chuyển bàn DIRTY sau thanh toán và lưu log kiểm toán bất biến.
* [x] **Hợp đồng API & Giao thức thời gian thực:** Đặc tả 35 RESTful endpoints (`docs/api/openapi.yaml`) kết hợp Socket.io phục vụ đồng bộ giỏ hàng nhóm và trạng thái món ăn KDS.
* [x] **Mô hình bảo mật phiên bàn:** Thiết kế cơ chế Host OTP chống order trộm và phân định quyền hạn rõ ràng giữa GUEST và STAFF.

---

## 2. Lộ Trình Triển Khai 2 Giai Đoạn (MVP → Mở Rộng)

Dự án được chia thành **2 giai đoạn** theo nguyên tắc: **Giai đoạn 1 phải chạy trọn một vòng phục vụ khách** (vào bàn → gọi món → bếp nấu → mang món ra → thanh toán → dọn bàn). Các chức năng AI, tự động hóa nâng cao và báo cáo được dời sang Giai đoạn 2.

| Giai đoạn | Mục tiêu | User Stories | Story Points | Tỷ trọng |
| :--- | :--- | :---: | :---: | :---: |
| **Giai đoạn 1 — MVP** | Vòng phục vụ khép kín chạy trơn tru với các chức năng chính | 15 | 35 SP | **≈ 66%** |
| **Giai đoạn 2 — Mở rộng** | AI, cọc & No-Show, báo cáo điều hành, mở rộng hạ tầng | 6 | 18 SP | **≈ 34%** |

> Ngoài story point, toàn bộ phần hạ tầng (khởi tạo CSDL, Socket.io, triển khai) thuộc Giai đoạn 1, nên khối lượng thực tế của Giai đoạn 1 sẽ hơn 2/3 một chút.

```mermaid
gantt
    title Lộ Trình Triển Khai 2 Giai Đoạn Của SmartRestaurant
    dateFormat  YYYY-MM-DD
    section Giai đoạn 1: MVP
    CSDL PostgreSQL 16 (14 bảng) & 4 Triggers        :done, g1_db, 2026-11-01, 3d
    Xác thực JWT, RBAC & Quản trị tài khoản          :active, g1_auth, after g1_db, 2d
    Sơ đồ bàn 2D, máy trạng thái 4 màu & dọn bàn     :g1_floor, after g1_auth, 3d
    Đặt bàn cơ bản & Quản lý xếp bàn thủ công        :g1_res, after g1_floor, 2d
    Quét QR xem Menu, Walk-in & Host OTP check-in    :g1_qr, after g1_res, 3d
    Giỏ hàng nhóm Socket.io & Host OTP chốt đơn      :g1_cart, after g1_qr, 3d
    KDS 1-chạm, báo hết món & hủy món phân tầng      :g1_kds, after g1_cart, 3d
    Staff App: chuông gọi phục vụ & hỗ trợ hủy món   :g1_staff, after g1_kds, 2d
    Pay-at-Table VietQR, Webhook & thu tiền mặt      :g1_pay, after g1_staff, 3d
    Kiểm thử E2E & nghiệm thu MVP                    :crit, g1_done, after g1_pay, 2d
    section Giai đoạn 2: Mở rộng
    Cọc VietQR (≥6 khách / VIP) & Cron No-Show       :g2_dep, after g1_done, 3d
    AI Table Allocation Engine & gửi SMS Host OTP    :g2_ai, after g2_dep, 4d
    AI Chatbot tư vấn                                :g2_chat, after g2_ai, 2d
    Dashboard KPI & màn tra cứu Audit Log            :g2_dash, after g2_chat, 3d
    Cấu hình tham số, Redis & kiểm thử E2E toàn diện :g2_done, after g2_dash, 2d
```

### 2.1 Giai Đoạn 1 — MVP (15 User Stories · 35 SP)

| Nhóm | User Story | SP | Phạm vi trong MVP |
| :--- | :--- | :---: | :--- |
| Nền tảng | **US21** Quản trị tài khoản & RBAC | 3 | Đăng nhập JWT, 5 vai trò, CRUD tài khoản. *Chưa có màn cấu hình tham số.* |
| Nền tảng | **US19** Trigger tự động ghi Audit Log | 2 | Cài đủ 4 Trigger; quy tắc hủy món được bảo vệ ở tầng CSDL ngay từ đầu. |
| Đặt bàn | **US02** Đặt bàn & chọn khu vực ưu tiên | 3 | Form đặt bàn, sinh Host OTP hiển thị trên vé điện tử. **Quản lý xếp bàn thủ công** (`PATCH /reservations/{id}/allocate`). Không cọc. |
| Gọi món | **US05** Quét QR xem Menu & Order List | 2 | Đầy đủ. |
| Gọi món | **US06** Khách vãng lai check-in | 2 | Đầy đủ (kiểm tra lịch hẹn 90 phút). |
| Gọi món | **US07** Giỏ hàng nhóm thời gian thực | 3 | Socket.io room trong bộ nhớ của 1 server (chưa dùng Redis). |
| Gọi món | **US08** Host OTP chốt đơn gửi bếp | 2 | Đầy đủ. |
| Gọi món | **US10** Khách tự hủy món PENDING | 2 | Đầy đủ. |
| Bếp | **US09** KDS 1-chạm COOKING / READY | 3 | Đầy đủ, chia món theo trạm. |
| Bếp | **US17** Quản lý menu & báo hết món | 1 | Đầy đủ. |
| Phục vụ | **US11** Nhân viên hủy món COOKING | 2 | Đầy đủ (bắt buộc lý do). |
| Phục vụ | **US12** Chuông gọi phục vụ | 2 | Đầy đủ. |
| Phục vụ | **US14** Dọn bàn DIRTY → AVAILABLE | 2 | Đầy đủ. |
| Phục vụ | **US16** Sơ đồ bàn 2D thời gian thực | 3 | Đầy đủ 4 màu trạng thái. |
| Thanh toán | **US13** Pay-at-Table | 3 | VietQR động + Webhook, kèm **phương án dự phòng: nhân viên thu tiền mặt/thẻ** (`OPEN → PAID`). Tiền cọc = 0, công thức hóa đơn giữ nguyên. |

**API thuộc Giai đoạn 1 (30/35 endpoint):** `/auth/*`, `/admin/users*`, `/areas`, `/tables*`, `/reservations*` (gồm `allocate` cho Quản lý), `/sessions/*`, `/orders/*`, `/kds/*`, `/menu*`, `/service-calls*`, `/invoices/*`, `/payments/webhook` (chỉ sự kiện thanh toán hóa đơn).

**Sự kiện Socket.io:** đủ 6 sự kiện `cart_updated`, `item_status_changed`, `menu_availability_changed`, `service_call_created`, `table_status_changed`, `invoice_updated`.

**Tạm thời đơn giản hóa so với thiết kế đầy đủ:**

| Thiết kế đầy đủ | Cách làm trong MVP | Bổ sung ở Giai đoạn 2 |
| :--- | :--- | :--- |
| AI tự xếp bàn ở mốc T-60 | Quản lý xếp bàn thủ công trên Manager Console | Worker `aiTableAllocator` gọi cùng service xếp bàn |
| Gửi Host OTP qua SMS/Zalo | Hiển thị OTP trên vé điện tử sau khi đặt bàn | Tích hợp SMS/Zalo Gateway |
| Cọc VietQR & phạt No-Show | Đặt bàn không cọc; Quản lý tự hủy đơn trễ hẹn | US03 + US15 |
| Redis Pub/Sub cho giỏ hàng | Socket.io room trong bộ nhớ (1 instance) | Redis adapter để chạy nhiều instance |
| Tham số trong `system_settings` | Giá trị mặc định nạp từ seed | Màn cấu hình `/admin/settings` |

### 2.2 Giai Đoạn 2 — Mở Rộng (6 User Stories · 18 SP)

| Nhóm | User Story | SP | Ghi chú |
| :--- | :--- | :---: | :--- |
| Cọc & No-Show | **US03** Cọc VietQR tự động (nhóm ≥ 6 / phòng VIP) | 3 | Đi cùng US15: không có cọc thì không có gì để phạt. Mở rộng `POST /reservations` và webhook cho sự kiện cọc. |
| Cọc & No-Show | **US15** Cron phạt cọc & nhả bàn khi No-Show | 2 | Worker `noShowReleaser`, cảnh báo ở phút 15, nhả bàn ở phút 20. |
| AI | **US04** AI Table Allocation Engine | 5 | Thay thao tác xếp bàn thủ công; Quản lý vẫn giữ quyền ghi đè. Kèm gửi SMS Host OTP. |
| AI | **US01** AI Chatbot tư vấn | 2 | `POST /chatbot/messages`. |
| Điều hành | **US18** Dashboard KPI | 3 | `GET /dashboard/kpi`, cần dữ liệu thật tích lũy từ MVP. |
| Điều hành | **US20** Màn tra cứu Audit Log | 3 | `GET /audit/logs`; dữ liệu đã được Trigger ghi từ Giai đoạn 1. |

**Hạng mục bổ sung (không tính story point):** phần cấu hình tham số của US21 (`GET /admin/settings`, `PUT /admin/settings/{key}`), SMS/Zalo Gateway, Redis 7 cho giỏ hàng và khóa phân tán.

**API bổ sung ở Giai đoạn 2 (5 endpoint mới):** `POST /chatbot/messages`, `GET /dashboard/kpi`, `GET /audit/logs`, `GET /admin/settings`, `PUT /admin/settings/{key}`.

### 2.3 Rủi Ro Chính

| Rủi ro | Giai đoạn | Biện pháp |
| :--- | :---: | :--- |
| Webhook ngân hàng thật cần dịch vụ trung gian (SePay, Casso…) | 1 | Giữ luồng nhân viên thu tiền mặt làm dự phòng; dùng webhook giả lập khi demo. |
| Mất kết nối WebSocket làm giỏ hàng lệch giữa các máy | 1 | Client tải lại giỏ hàng từ server khi kết nối lại. |
| Thuật toán AI xếp bàn cho kết quả kém | 2 | Quản lý luôn có quyền ghi đè; dữ liệu xếp tay từ MVP dùng để kiểm chứng thuật toán. |

---

## 3. Tiêu Chuẩn Hoàn Thành (Definition of Done - DoD)

### 3.1 DoD cho từng tính năng

Một tính năng chỉ được đánh giá là hoàn thành khi thỏa mãn:
1. Mã nguồn tuân thủ coding conventions, không phát sinh cảnh báo lint hay lỗi console.
2. Tất cả endpoints thỏa mãn hợp đồng đặc tả API và có mã phản hồi chuẩn hóa.
3. Cơ chế kiểm soát quyền hủy món được bảo vệ 2 lớp: Client UI chặn bấm và Database Trigger chặn ở tầng CSDL.
4. Mọi thao tác hủy món, phạt/hoàn cọc, chuyển bàn, thanh toán và đổi cấu hình đều được lưu vết bất biến trong bảng `audit_logs`; yêu cầu gọi phục vụ được lưu trong `service_calls`.
5. Giao diện Web App tương thích mượt mà trên trình duyệt di động iOS Safari & Android Chrome mà không cần cài đặt ứng dụng.

### 3.2 Tiêu chí nghiệm thu kết thúc Giai đoạn 1 (MVP Exit Criteria)

MVP được nghiệm thu khi chạy trọn vẹn **kịch bản demo end-to-end** sau mà không cần can thiệp vào CSDL:

1. Khách đặt bàn trên Customer Portal → nhận vé điện tử có mã đặt bàn và Host OTP.
2. Quản lý xếp bàn cho phiếu đặt trên Manager Console → bàn chuyển 🟡 `RESERVED`.
3. Chủ bàn quét QR, nhập Host OTP → bàn 🔴 `OCCUPIED`, hóa đơn chung `OPEN`. Một khách vãng lai mở phiên ở bàn khác.
4. Hai điện thoại cùng bàn thêm món vào giỏ hàng nhóm và thấy nhau cập nhật realtime → Chủ bàn nhập OTP gửi bếp.
5. Khách tự hủy 1 món `PENDING`; KDS chạm `COOKING` → nút hủy trên máy khách bị khóa; nhân viên hủy 1 món `COOKING` kèm lý do → có bản ghi trong `audit_logs`.
6. Bếp báo hết 1 món → món đó hiển thị hết hàng trên máy khách ngay lập tức.
7. Khách bấm chuông gọi phục vụ → Staff App nhận được thông báo.
8. Chủ bàn thanh toán bằng VietQR (hoặc nhân viên thu tiền mặt) → hóa đơn `PAID`, bàn ⚫ `DIRTY` → nhân viên bấm "Đã dọn xong" → bàn 🟢 `AVAILABLE`.

Đạt các tiêu chí nghiệm thu tương ứng: AC-03, AC-04, AC-05, AC-06, AC-07 (không có cọc), AC-09, AC-10, AC-11, AC-13 (KB1, KB2), AC-14 (phần tài khoản & RBAC), AC-01 (KB2, phần form đặt bàn).
