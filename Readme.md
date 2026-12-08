# SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động

SmartRestaurant là hệ sinh thái tự động hóa vận hành nhà hàng khép kín, ứng dụng AI để tối ưu hóa công suất lấp đầy sàn và trao quyền tự phục vụ (Self-Service) trọn vẹn cho thực khách. Hệ thống giải quyết triệt để 3 điểm nghẽn lớn của quy trình phục vụ truyền thống bằng sự kết hợp liền mạch giữa: **AI Booking Chatbot tư vấn**, **Thuật toán AI phân bổ bàn tự động (AI Table Allocation Engine)**, **Quét QR xem Menu & Order List mở tại bàn**, **Bảo mật chốt đơn bằng Host OTP**, **Giỏ hàng nhóm thời gian thực (Collaborative Group Cart)**, **Màn hình trạm bếp 1-chạm (Kitchen Display System - KDS)**, **Quy tắc hủy món phân tầng thông minh**, **Tự thanh toán tại bàn (Pay-at-Table cấn trừ 100% cọc)**, và **Cơ chế lưu vết kiểm toán bất biến (Immutable Audit Trail) ở tầng PostgreSQL Trigger**.

---

## 1. Yêu Cầu Nghiệp Vụ — Use Cases, INVEST Stories & Tiêu Chí Nghiệm Thu (Acceptance Criteria)

Tập yêu cầu định nghĩa các mục tiêu SmartRestaurant cần đạt được, giá trị tự động hóa mang lại và các tiêu chí nghiệm thu có thể kiểm chứng được trong dịch vụ hàng ngày. Toàn bộ yêu cầu chức năng được cấu trúc thành 21 ca sử dụng (Use Cases), kiểm chứng theo tiêu chuẩn Agile INVEST và phân định ranh giới theo ma trận phân quyền dựa trên vai trò (RBAC).

### 1.1 Bối Cảnh Thực Tế & 3 Nỗi Đau Vận Hành Cốt Lõi (Problem Statement)

1. **Đặt bàn thủ công:**  
   Gây khó khăn và quá tải cho quản lý trong việc theo dõi, sắp xếp lịch đặt và kiểm soát lượng khách, đặc biệt là vào những khung giờ cao điểm đông khách.
2. **Order tốn thời gian:**  
   Nhân viên phải di chuyển đến từng bàn để tiếp nhận yêu cầu gọi món. Khi nhà hàng đông khách, thời gian chờ tăng và hiệu suất phục vụ giảm.
   
3. **Quản lý phân tán và thiếu đồng bộ:**  
   Thiếu dữ liệu thời gian thực về trạng thái bàn. Quản lý ca không nắm bắt được tức thời tình trạng bàn nào đang có khách, bàn nào sắp đến giờ đặt hoặc đang chờ dọn vệ sinh, làm giảm tốc độ xoay vòng lượt khách tiếp theo.

### 1.2 Sơ Đồ Tư Duy Sản Phẩm (Product Mind Map)

![SmartRestaurant Mindmap](./docs/mindmap.png)

---

### 1.3 INVEST requirements

The V1 backlog includes 21 user stories mapped 1-to-1 to 21 use cases. These stories cover AI booking chatbot, table reservations with soft preferences, dynamic VietQR deposits, AI table allocation, open QR menu & order list access, walk-in check-in, collaborative group cart, Host OTP order submission, kitchen display system (KDS), dish cancellation, smart service bell, pay-at-table with 100% deposit deduction, table cleaning, auto-release on no-show, 2D floor map, menu management, executive dashboard, immutable audit logs, audit investigation, and user administration. Before a user story is ready for development, it is checked using the INVEST criteria.

#### Danh Mục 21 User Stories (V1 Backlog):

| Mã US | Giai Đoạn | Tác Nhân (Role) | Câu Chuyện Người Dùng (User Story Format: As a... I want... So that...) | Ánh Xạ UC |
| :--- | :---: | :--- | :--- | :---: |
| **US01** | GĐ2 | Thực khách | Là thực khách, tôi muốn trò chuyện với Chatbot AI để nhận gợi ý món ăn, không gian và khung giờ vắng phù hợp. | UC01 |
| **US02** | GĐ1 (xếp bàn thủ công) | Thực khách | Là khách hàng, tôi muốn đăng ký đặt bàn và chọn vị trí ưu tiên mềm để AI sắp xếp theo sở thích của tôi. | UC02 |
| **US03** | GĐ2 | Khách đoàn/VIP | Là khách đi đoàn đông ($\ge 6$) hoặc phòng VIP, tôi muốn thanh toán cọc VietQR tự động để giữ chỗ chắc chắn. | UC03 |
| **US04** | GĐ2 | Hệ thống AI | Là hệ thống AI, tôi muốn tự động phân bổ bàn trước 60 phút và gửi SMS Host OTP để tối đa hóa công suất sàn. | UC04 |
| **US05** | GĐ1 | Thực khách | Là khách tại bàn (hoặc người đến trước), tôi muốn quét QR để xem ngay Menu và Order List mà không bị chặn bởi mật khẩu. | UC05 |
| **US06** | GĐ1 | Khách vãng lai | Là khách vãng lai, tôi muốn quét QR bàn trống để hệ thống kiểm tra lịch và kích hoạt phiên ăn tức thì. | UC06 |
| **US07** | GĐ1 (Redis: GĐ2) | Khách cùng bàn | Là thành viên cùng bàn, tôi muốn tham gia Giỏ hàng nhóm thời gian thực để cùng bạn bè chọn món trên điện thoại riêng. | UC07 |
| **US08** | GĐ1 | Chủ bàn (Host) | Là chủ bàn, tôi muốn nhập mã Host OTP để chốt đơn gửi bếp, tránh người ngoài quét trộm QR phá hoại làm phát sinh bill. | UC08 |
| **US09** | GĐ1 | Đầu bếp | Là đầu bếp, tôi muốn nhận order theo trạm trên màn hình KDS và chạm 1-chạm để chuyển trạng thái COOKING và READY. | UC09 |
| **US10** | GĐ1 | Khách hàng | Là khách hàng, tôi muốn tự do bấm hủy món đang ở trạng thái PENDING để đổi món khác mà không cần gọi bồi bàn. | UC10 |
| **US11** | GĐ1 | Khách hàng | Là khách hàng, tôi muốn gọi nhân viên hỗ trợ khi muốn hủy món đang COOKING để kiểm tra với bếp trước khi hủy. | UC11 |
| **US12** | GĐ1 | Khách hàng | Là khách hàng, tôi muốn bấm chuông gọi phục vụ thông minh để yêu cầu đá, khăn lạnh, gia vị trực tiếp từ điện thoại. | UC12 |
| **US13** | GĐ1 (cọc = 0) | Khách hàng | Là khách hàng, tôi muốn tự thanh toán tại bàn (Pay-at-table) được khấu trừ 100% tiền cọc và quét VietQR động. | UC13 |
| **US14** | GĐ1 | Nhân viên sàn | Là nhân viên phục vụ, tôi muốn nhận danh sách bàn DIRTY và bấm nút xác nhận dọn xong để đưa bàn về AVAILABLE. | UC14 |
| **US15** | GĐ2 | Hệ thống Cron | Là hệ thống tự động, tôi muốn tự động phạt 100% cọc và nhả bàn khi khách trễ hẹn quá 20 phút (No-Show). | UC15 |
| **US16** | GĐ1 | Quản lý / Phục vụ| Là nhân viên, tôi muốn quan sát sơ đồ mặt bằng 2D thời gian thực với 4 màu trạng thái để nắm bắt nhịp độ phục vụ. | UC16 |
| **US17** | GĐ1 | Đầu bếp / Quản lý| Là đầu bếp/quản lý, tôi muốn chạm 1 nút để báo hết món tức thì trên toàn bộ Web App của khách khi thiếu nguyên liệu. | UC17 |
| **US18** | GĐ2 | Quản lý nhà hàng | Là quản lý, tôi muốn xem Dashboard KPI doanh thu và đo lường tỷ lệ tự phục vụ (Self-service rate) của khách hàng. | UC18 |
| **US19** | GĐ1 | Hệ thống CSDL | Là hệ thống, tôi muốn PostgreSQL Trigger tự động ghi nhật ký bất biến khi phát sinh hành vi nhạy cảm (hủy món, hoàn tiền). | UC19 |
| **US20** | GĐ2 | Quản lý / Auditor| Là quản lý, tôi muốn tra cứu nhật ký kiểm toán bất biến để rà soát các hành vi hủy món và ngăn chặn gian lận nội bộ. | UC20 |
| **US21** | GĐ1 (cấu hình tham số: GĐ2) | Quản trị viên | Là Admin, tôi muốn quản trị tài khoản người dùng, phân quyền RBAC và cấu hình các tham số ngưỡng cọc / thuật toán AI. | UC21 |

#### Kiểm Thẩm Định Tiêu Chuẩn INVEST:

| Criterion | Meaning in SmartRestaurant |
| :--- | :--- |
| **Independent** | Each story should provide a clear feature and depend on other stories only when necessary. |
| **Negotiable** | The UI and technical implementation can change as long as the main goal and permission rules stay the same. |
| **Valuable** | Each story should provide value to the user or the business. |
| **Estimable** | Roles, inputs, outputs, dependencies, and important failure outcomes are documented. |
| **Small** | Each story covers one primary capability and can be divided into API, application, persistence, UI, and test tasks. |
| **Testable** | Every story maps to observable acceptance criteria and expected authorization, validation, and error behavior. |

---

### 1.4 Ca Sử Dụng & Sơ Đồ Hệ Thống (Use Cases & Diagram)

Phạm vi chức năng của hệ thống được quy chuẩn hóa thành **21 Ca sử dụng (UC01–UC21)** bao phủ trọn vẹn 10 miền vận hành tự động hóa, phân định rõ ràng quyền hạn giữa các nhóm tác nhân (Khách hàng, Trạm bếp KDS, Staff Concierge, Quản lý và Bộ não AI).

Toàn bộ bảng danh mục ca sử dụng và sơ đồ quan hệ Use Case Mermaid đã được đặc tả chi tiết và lưu trữ độc lập tại:
* 📂 **Xem chi tiết Đặc tả 21 Ca sử dụng & Sơ đồ Use Case:** [docs/03-use-cases.md](./docs/03-use-cases.md)
* 📂 **Xem Ma trận ánh xạ truy vết yêu cầu (Traceability Matrix):** [docs/traceability/rtm.md](./docs/traceability/rtm.md)

---

### 1.5 Ma Trận Phân Quyền Theo Vai Trò (RBAC Matrix)

Hệ thống thiết lập ranh giới quyền hạn chặt chẽ giữa 5 vai trò, đảm bảo trải nghiệm tự phục vụ mượt mà cho khách hàng nhưng vẫn bảo toàn an ninh tài chính và tính toàn vẹn dữ liệu:

| Quyền Hạn Nghiệp Vụ | Admin | Manager | Staff Concierge | Đầu Bếp (Chef) | Khách Hàng (Mọi người / Host) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Trò chuyện với AI Chatbot** | Toàn quyền | Toàn quyền | Toàn quyền | Toàn quyền | Toàn quyền |
| **Đặt bàn & Đăng ký ưu tiên mềm** | Toàn quyền | Toàn quyền | Hỗ trợ khách | Bị chặn | Tự thực hiện |
| **AI Phân bổ bàn tự động** | Cấu hình AI | Xem & ghi đè bàn | Bị chặn | Bị chặn | Nhận thông báo SMS |
| **Quét QR xem Menu & Order List bàn** | Toàn quyền | Toàn quyền | Hỗ trợ mở | Bị chặn | **Bất kỳ ai quét QR đều xem được (Không cần OTP)** |
| **Thêm món vào Giỏ hàng nhóm** | Toàn quyền | Toàn quyền | Hỗ trợ order | Bị chặn | Mọi người cùng bàn tự do thêm món |
| **Chốt đơn gửi bếp (Submit Order)** | Toàn quyền | Toàn quyền | Hỗ trợ chốt | Bị chặn | **Bắt buộc nhập đúng Host OTP (Chủ bàn duyệt)** |
| **KDS nhận nấu (`COOKING`) & báo xong**| Toàn quyền | Toàn quyền | Bị chặn | **Toàn quyền trạm bếp** | Bị chặn |
| **Tự hủy món đang `PENDING`** | Toàn quyền | Toàn quyền | Bị chặn | Bị chặn | **Khách tự do bấm hủy 100%** |
| **Hủy món đang nấu `COOKING`** | Toàn quyền | Toàn quyền | **Xác nhận với bếp (Cần lý do)**| Bị chặn | **Bị khóa — Phải gọi nhân viên** |
| **Chuông gọi phục vụ thông minh** | Xem log | Xem log | **Nhận rung chuông** | Bị chặn | **Khách bấm gọi trên Web** |
| **Pay-at-Table (Trừ 100% cọc)** | Toàn quyền | Toàn quyền | Thu tiền mặt nếu lỗi | Bị chặn | **Khách tự quét VietQR tại bàn** |
| **Xác nhận đã dọn xong bàn `DIRTY`**| Toàn quyền | Toàn quyền | **Chạm nút hoàn tất dọn** | Bị chặn | Bị chặn |
| **Quản lý menu & Báo hết món** | Toàn quyền | Toàn quyền | Bị chặn | **Bật/tắt hết món** | Bị chặn |
| **Dashboard KPI** | Toàn quyền | Toàn quyền | Bị chặn | Bị chặn | Bị chặn |
| **Tra cứu Nhật ký kiểm toán bất biến**| Toàn quyền | Toàn quyền | Bị chặn | Bị chặn | Bị chặn |
| **Quản trị tài khoản, RBAC & tham số** | Toàn quyền | Bị chặn | Bị chặn | Bị chặn | Bị chặn |

---

### 1.6 Lộ Trình Triển Khai 2 Giai Đoạn (MVP → Mở Rộng)

Backlog 53 story points được chia thành 2 giai đoạn. **Giai đoạn 1 phải chạy trọn một vòng phục vụ khách** (vào bàn → gọi món → bếp nấu → mang món ra → thanh toán → dọn bàn); các chức năng AI, cọc & No-Show và báo cáo điều hành được dời sang Giai đoạn 2.

| Giai đoạn | Phạm vi chức năng | User Stories | SP |
| :--- | :--- | :--- | :---: |
| **GĐ1 — MVP (≈ 66%)** | Tài khoản & RBAC, 4 Trigger CSDL, đặt bàn cơ bản (Quản lý xếp bàn thủ công), quét QR & walk-in, giỏ hàng nhóm, Host OTP chốt đơn, KDS 1-chạm, hủy món phân tầng, báo hết món, chuông gọi, sơ đồ 2D & dọn bàn, Pay-at-Table (có dự phòng thu tiền mặt) | US02, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 16, 17, 19, 21 | 35 |
| **GĐ2 — Mở rộng (≈ 34%)** | Cọc VietQR, Cron phạt No-Show, AI Table Allocation + SMS Host OTP, AI Chatbot, Dashboard KPI, tra cứu Audit Log, cấu hình tham số, Redis | US01, 03, 04, 15, 18, 20 | 18 |

📂 **Xem chi tiết Gantt, phạm vi rút gọn của MVP và tiêu chí nghiệm thu kết thúc Giai đoạn 1:** [docs/09-step-7-readiness.md](./docs/09-step-7-readiness.md)

---

## 2. Kiến Trúc Thông Tin & Trải Nghiệm Giao Diện Người Dùng (Information Architecture & UI/UX)

SmartRestaurant tổ chức kiến trúc thông tin phân tán theo thời gian thực (Real-time Distributed IA) kết nối liền mạch 5 phân hệ vận hành. Toàn bộ trải nghiệm được thiết kế theo triết lý **Zero-Friction** (không rào cản truy cập), **Single-Source-of-Truth** (dữ liệu đồng bộ tức thì qua WebSocket), và **Automation-First** (hệ thống tự động kích hoạt thay vì chờ nhân viên thao tác thủ công).

---

### 2.1 Bản Đồ Kiến Trúc Thông Tin 5 Phân Hệ (Information Architecture Sitemap)

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        KIẾN TRÚC THÔNG TIN 5 PHÂN HỆ                                   │
├─────────────────────┬──────────────────────────┬───────────────────────────────────────┤
│ 1. CỔNG KHÁCH HÀNG  │ 2. SCAN-TO-ORDER & PAY   │ 3. TRẠM BẾP KDS                       │
│    (Web 1-Page)     │    (Dine-in Web App)     │    (Kitchen Display System)           │
├─────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│ • Hero Section      │ • Quét QR xem Menu mở    │ • Phân trạm: Bếp Nóng, Nguội, Bar     │
│ • AI Chatbot Drawer │ • Xem Order List của bàn │ • Chạm 1: Bắt đầu nấu COOKING         │
│ • Thực đơn tinh hoa │ • Giỏ hàng nhóm realtime │ • Chạm 2: Nấu xong READY              │
│ • Vị trí ưu tiên mềm│ • Chốt gửi bếp bằng OTP  │ • Nút báo hết món tức thì             │
│ • Cọc VietQR động   │ • Tự hủy món PENDING     ├───────────────────────────────────────┤
│ • Vé điện tử BK-xxxx│ • Chuông gọi thông minh  │ 4. STAFF CONCIERGE APP (Trợ lý sàn)   │
├─────────────────────┼──────────────────────────┼───────────────────────────────────────┤
│                     │ • Pay-at-table trừ cọc   │ • Nhận cảnh báo chuông gọi phục vụ    │
│ 5. MANAGER CONSOLE  │                          │ • Can thiệp hủy món COOKING (có lý do)│
│ • Sơ đồ 2D realtime │                          │ • Danh sách bàn DIRTY & nút dọn xong  │
│ • Dashboard KPI     │                          │ • Hỗ trợ khách lớn tuổi order hộ      │
│ • Audit log Trigger │                          │                                       │
└─────────────────────┴──────────────────────────┴───────────────────────────────────────┘
```

#### Chi Tiết Chức Năng 5 Phân Hệ Vận Hành:

1. **Cổng Khách Hàng & AI Chatbot (Web 1-Page):**
   * **Hero Section & Trải Nghiệm Ẩm Thực:** Giới thiệu phong vị nhà hàng, không gian kiến trúc và văn hóa phục vụ.
   * **AI Chatbot Drawer:** Tương tác ngôn ngữ tự nhiên, gợi ý món ăn theo sở thích thực khách, dự báo khung giờ vắng và đề xuất không gian bàn phù hợp.
   * **Phiếu Đặt Bàn Thông Minh:** Cho phép đăng ký số lượng khách, thời gian và lựa chọn **Vị trí ưu tiên mềm (Soft Preference)** (Sảnh chính, Ban công ngoài trời, Phòng VIP).
   * **Cổng Thanh Toán Cọc VietQR:** Tự động sinh mã VietQR động đối với bàn tiệc đông ($\ge 6$ người) hoặc phòng VIP, xác thực thanh toán qua Webhook ngân hàng.
   * **Vé Điện Tử:** Xuất vé xác nhận đặt chỗ mã `BK-xxxx` kèm mã **Host OTP** 4 số bí mật cho chủ bàn.

2. **Dine-in Web App (Scan-to-Order & Pay-at-Table):**
   * **Quét QR Mở Menu & Order List:** Bất kỳ ai quét mã QR tại bàn đều xem được Thực đơn và Danh sách món đang gọi của bàn mà không cần mật khẩu hay đăng nhập.
   * **Khách Vãng Lai Check-in:** Khách vào bàn trống `AVAILABLE` (không có lịch đặt trong 90 phút tới) có thể quét QR kích hoạt phiên ăn tức thì chỉ bằng số điện thoại.
   * **Giỏ Hàng Nhóm Thời Gian Thực (Collaborative Group Cart):** Mọi thành viên cùng bàn tự do chọn món, thêm ghi chú trên máy cá nhân và thấy giỏ hàng của nhau cập nhật qua WebSocket.
   * **Host OTP Mở Hóa Đơn Chung & Chốt Đơn Gửi Bếp:** Chủ bàn nhập Host OTP để mở hóa đơn chung của bàn; sau đó cả bàn cùng thêm món, và duy nhất chủ bàn mới có quyền duyệt gửi bếp. Mỗi lần gửi bếp, món được cộng dồn vào cùng một hóa đơn, ngăn chặn hành vi quét trộm làm sai lệch bill.
   * **Tự Hủy Món PENDING & Chuông Gọi:** Khách được quyền tự do bấm hủy món đang chờ chế biến (`PENDING`); đối với món đang nấu (`COOKING`), khách bấm chuông gọi nhân viên hỗ trợ.
   * **Tự Thanh Toán Tại Bàn (Pay-at-Table):** Bảng kê chi phí trực tiếp khấu trừ 100% số tiền đã cọc, quét VietQR động chính xác từng đồng và nhận hóa đơn điện tử e-receipt ngay tại bàn.

3. **Màn Hình Trạm Bếp KDS (Kitchen Display System):**
   * **Phân Luồng Đơn Hàng Theo Trạm:** Tự động tách đơn về các trạm chuyên biệt (Bếp Nóng, Bếp Nguội, Quầy Bar/Pha chế).
   * **Thao Tác 1-Chạm Siêu Tốc:**
     * *Chạm 1:* Chuyển sang `COOKING` $\rightarrow$ Hệ thống khóa ngay quyền tự hủy của khách và đồng bộ lên màn hình khách.
     * *Chạm 2:* Chuyển sang `READY` $\rightarrow$ Phát tín hiệu âm thanh và rung chuông báo nhân viên sàn ra món.
   * **Báo Hết Món Tức Thì:** Đầu bếp chạm 1 nút tắt món khi hết nguyên liệu, món lập tức ẩn hoặc hiển thị "Hết hàng" trên toàn bộ thiết bị khách hàng.

4. **Staff Concierge App (Trợ Lý Phục Vụ Sàn Di Động):**
   * **Tiếp Nhận Cuộc Gọi Thông Minh:** Rung chuông cảnh báo kèm vị trí bàn và phân loại nhu cầu (thêm đá, khăn lạnh, hỗ trợ đổi món).
   * **Can Thiệp Hủy Món Ngoại Lệ:** Xác nhận hủy món đang nấu (`COOKING`) kèm ghi chú lý do bắt buộc để đối soát nguyên vật liệu.
   * **Xoay Vòng Bàn Nhanh Chóng:** Nhận danh sách bàn vừa thanh toán chuyển sang trạng thái ⚫ `DIRTY`; sau khi dọn sạch, nhân viên bấm nút 1-chạm để chuyển bàn về 🟢 `AVAILABLE` cho khách tiếp theo.

5. **Manager & Admin Console (Bảng Điều Hành Trung Tâm):**
   * **Sơ Đồ Mặt Bằng 2D Thời Gian Thực:** Giám sát trực quan trạng thái toàn bộ bàn ăn với 4 màu chuẩn hóa (🟢 `AVAILABLE`, 🟡 `RESERVED`, 🔴 `OCCUPIED`, ⚫ `DIRTY`) kèm số tiền tạm tính của từng bàn.
   * **AI Allocation Monitor:** Theo dõi và can thiệp thuật toán AI phân bổ bàn tự động trước giờ hẹn.
   * **Executive Dashboard KPI:** Biểu đồ doanh thu theo ca, thời gian trung bình ra món của bếp, và tỷ lệ khách tự phục vụ (Self-service rate).
   * **Audit Log Bất Biến:** Bộ lọc tra cứu đối soát mọi thao tác nhạy cảm (hủy món, đổi bàn, hoàn tiền) được ghi nhận tự động từ PostgreSQL Triggers.

📂 **Xem chi tiết Bản đồ Kiến trúc Thông tin & Đặc tả Luồng UI/UX:** [docs/04-information-architecture.md](./docs/04-information-architecture.md)

---

### 2.2 Luồng Trải Nghiệm Người Dùng Trọng Yếu (End-to-End User Journeys)

```mermaid
journey
    title Hành Trình Trải Nghiệm Thực Khách (The Guest Journey)
    section Đặt Bàn & Đến Quán
      Trò chuyện với AI Chatbot tư vấn: 5: Khách hàng
      Chọn vị trí ưu tiên & đặt chỗ: 5: Khách hàng
      Quét VietQR cọc tự động (nếu đoàn đông): 4: Khách hàng
      Nhận vé điện tử & mã Host OTP: 5: Khách hàng
    section Trải Nghiệm Tại Bàn
      Quét QR xem Menu & Order List mở: 5: Khách hàng
      Cùng bạn bè thêm món vào Giỏ hàng nhóm: 5: Khách hàng
      Chủ bàn nhập Host OTP chốt đơn gửi bếp: 5: Chủ bàn (Host)
      Theo dõi tiến độ món (PENDING -> READY): 4: Khách hàng
      Tự hủy món PENDING hoặc bấm chuông gọi: 5: Khách hàng
    section Thanh Toán & Rời Quán
      Xem bảng kê Pre-bill khấu trừ 100% cọc: 5: Khách hàng
      Quét VietQR Pay-at-table tại bàn: 5: Khách hàng
      Nhận hóa đơn điện tử e-receipt: 5: Khách hàng
```

---

### 2.3 Bộ Sưu Tập Nguyên Mẫu Giao Diện Tiêu Biểu (UI Prototype Gallery)

Hệ sinh thái giao diện trực quan của SmartRestaurant được thiết kế theo phong cách Contemporary Luxury tối giản, sang trọng, tập trung tối ưu hóa luồng tương tác tự phục vụ của thực khách và vận hành sàn:

#### 📱 1. Cổng Khách Hàng & Đặt Bàn Trực Tuyến (Customer Portal)
Cổng trải nghiệm 1-Page tích hợp AI tư vấn ẩm thực, khám phá không gian kiến trúc và đăng ký vị trí ưu tiên mềm:

![Trang Chủ Cổng Khách Hàng](./docs/images/Customer/1.%20Home.png)
*Hình 2.1: Trang chủ Contemporary Luxury và cổng đặt bàn tự động SmartRestaurant.*

---

#### 🍽️ 2. Gọi Món Tự Phục Vụ Tại Bàn (Dine-in Scan-to-Order)
Thực khách quét mã QR để mở xem Menu và Order List tự do không cần OTP, tham gia giỏ hàng nhóm và chốt đơn:

![Digital Menu Tại Bàn](./docs/images/Customer/6.%20Digital%20Menu.png)
*Hình 2.2: Giao diện Thực đơn số và Order List mở tại bàn sau khi quét QR.*

---

#### 💳 3. Thanh Toán Tại Bàn Khấu Trừ Cọc (Pay-at-Table & E-Invoice)
Xem trước bảng kê Pre-bill tự động cấn trừ 100% số tiền cọc, quét VietQR động và kích hoạt bàn sang ⚫ `DIRTY`:

![Thanh Toán Tại Bàn Pay-at-Table](./docs/images/Customer/8.%20Payment.png)
*Hình 2.3: Bảng kê Pre-bill cấn trừ 100% tiền cọc và cổng thanh toán VietQR động.*

---

#### 📊 4. Sơ Đồ Mặt Bằng Sàn 2D & Điều Hành (Manager Floor Map 2D)
Giám sát trực quan 4 màu trạng thái mặt bằng theo thời gian thực (🟢 `AVAILABLE`, 🟡 `RESERVED`, 🔴 `OCCUPIED`, ⚫ `DIRTY`):

![Sơ Đồ Mặt Bằng Sàn 2D](./docs/images/Manager/Floor%20Plans.png)
*Hình 2.4: Sơ đồ mặt bằng kiến trúc 2D và máy trạng thái bàn ăn thời gian thực.*

> 💡 *Toàn bộ bộ ảnh nguyên mẫu giao diện chi tiết (13 màn hình) được lưu trữ đầy đủ trong thư mục [`docs/images/`](./docs/images/).*

---

## 3. Kiến Trúc Hệ Thống Mô Hình C4 (C4 Architecture Model)

Hệ thống SmartRestaurant được mô hình hóa kiến trúc theo chuẩn **C4 Model** (Context, Container, Component) nhằm trực quan hóa các ranh giới nghiệp vụ, hạ tầng dịch vụ và cơ chế tương tác thời gian thực:

### 3.1 C4 Level 1: Sơ Đồ Ngữ Cảnh Hệ Thống (System Context Diagram)

Sơ đồ ngữ cảnh mô tả các tác nhân con người và các hệ thống bên ngoài tương tác với nền tảng SmartRestaurant:

```mermaid
flowchart TB
    subgraph People["Tác Nhân Con Người (Actors)"]
        customer["Khách Hàng (Guest / Host)"]
        staff["Nhân Viên Phục Vụ (Staff Concierge)"]
        chef["Đầu Bếp (Kitchen / Bar Chef)"]
        manager["Quản Lý & Admin (Manager / Admin)"]
    end

    subgraph CoreSystem["Hệ Thống Lõi"]
        smartRestaurant["SmartRestaurant System
--
Nền tảng tự động hóa đặt bàn AI,
Scan-to-Order, Trạm bếp KDS,
Pay-at-table & Điều hành sàn 2D"]
    end

    subgraph ExternalSystems["Hệ Thống Tích Hợp Bên Ngoài (External Systems)"]
        bankSystem["Cổng VietQR / Napas247
--
Sinh mã QR chuyển khoản động &
Bắn Webhook xác nhận giao dịch"]
        smsSystem["Dịch Vụ SMS / Zalo Gateway
--
Gửi vé điện tử BK-xxxx &
Mã Host OTP bí mật cho chủ bàn"]
        aiSystem["Nền Tảng AI (Gemini / OpenAI API)
--
Mô hình ngôn ngữ tư vấn khẩu vị,
dự báo giờ vắng và tối ưu xếp bàn"]
    end

    customer -->|"Chatbot AI, Đặt bàn, Quét QR gọi món, Pay-at-table"| smartRestaurant
    staff -->|"Nhận chuông gọi, Hỗ trợ can thiệp, Dọn bàn DIRTY"| smartRestaurant
    chef -->|"1-chạm nhận nấu (COOKING) & Báo xong (READY) trên KDS"| smartRestaurant
    manager -->|"Giám sát sàn 2D, Dashboard KPI, Đối soát Audit Log"| smartRestaurant

    smartRestaurant -->|"Sinh mã QR cọc/thanh toán & Nhận Webhook"| bankSystem
    smartRestaurant -->|"Gửi SMS thông báo mã bàn & Host OTP"| smsSystem
    smartRestaurant -->|"Truy vấn gợi ý món ăn & Dự báo công suất"| aiSystem

    classDef core fill:#e8eaf6,stroke:#3f51b5,stroke-width:2px;
    classDef ext fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    classDef actor fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;

    class smartRestaurant core;
    class bankSystem,smsSystem,aiSystem ext;
    class customer,staff,chef,manager actor;
```

---

### 3.2 C4 Level 2: Sơ Đồ Kiến Trúc Container (Container Diagram)

SmartRestaurant tổ chức các ứng dụng Client độc lập kết nối đến Backend trung tâm thông qua RESTful API và kênh truyền thời gian thực WebSocket:

```mermaid
flowchart TB
    subgraph Clients["Tầng Ứng Dụng Khách & Thiết Bị (Client Layer)"]
        portalApp["1. Customer Portal (Web 1-Page)
--
React 18 + Vite
Chatbot AI, Đặt bàn & Cọc VietQR"]
        dineinApp["2. Dine-in Web App (PWA)
--
Quét QR xem Menu mở, Giỏ hàng
nhóm realtime, Host OTP chốt đơn,
Pay-at-table khấu trừ cọc 100%"]
        staffApp["3. Staff Concierge App
--
PWA di động cho nhân viên sàn
Nhận chuông gọi, Dọn bàn DIRTY"]
        kdsApp["4. Kitchen KDS Display
--
Màn hình cảm ứng trạm bếp
1-chạm COOKING/READY, Báo hết món"]
        managerApp["5. Manager Console
--
Vite + React SPA
Sơ đồ bàn 2D, Dashboard, Audit"]
    end

    subgraph BackendGateway["Tầng Dịch Vụ Ứng Dụng (Application Layer)"]
        apiServer["Backend API Server
--
Node.js 20 + Express 4
RESTful APIs & Socket.io Gateway
Quản lý Phiên, Order, Billing, Auth JWT"]
        backgroundWorker["AI & Background Workers
--
Worker Node.js & Cron Jobs
• AI Table Allocation (trước 60p)
• Auto-Release phạt No-show (20p)"]
    end

    subgraph DataLayer["Tầng Dữ Liệu & Hàng Đợi (Persistence & Messaging)"]
        db[("Database Server
--
PostgreSQL 16
14 bảng quan hệ 3NF, 11 ENUMs,
4 Database Triggers tự động")]
        redis[("In-Memory Cache & Broker
--
Redis 7
Real-time Cart Pub/Sub,
Session Storage & Distributed Lock")]
    end

    portalApp -->|"HTTPS / REST"| apiServer
    dineinApp -->|"HTTPS / REST & WSS"| apiServer
    staffApp -->|"HTTPS / REST & WSS"| apiServer
    kdsApp -->|"HTTPS / REST & WSS"| apiServer
    managerApp -->|"HTTPS / REST & WSS"| apiServer

    apiServer -->|"Đọc / Ghi trạng thái phiên & Giỏ hàng"| redis
    apiServer -->|"Giao dịch dữ liệu, Triggers kiểm toán"| db
    backgroundWorker -->|"Quét lịch đặt bàn, Thu hồi bàn trễ"| db
    backgroundWorker -->|"Phát sự kiện cập nhật sơ đồ sàn"| redis
```

---

### 3.3 C4 Level 3: Sơ Đồ Thành Phần Dịch Vụ Backend (Component Diagram)

Kiến trúc bên trong Backend API Server được module hóa rõ ràng theo Domain-Driven Design:

```mermaid
flowchart LR
    subgraph Controllers["API Controllers & Handlers"]
        c_auth["AuthController"]
        c_res["ReservationController"]
        c_sess["SessionController"]
        c_ord["OrderController"]
        c_kds["KitchenKdsController"]
        c_con["ConciergeController"]
        c_inv["InvoiceController"]
        c_floor["FloorMapController"]
        c_aud["AuditController"]
        c_chat["ChatbotController"]
        c_menu["MenuController"]
        c_admin["AdminController"]
        ws_cart["CartWebSocketGateway"]
    end

    subgraph Services["Core Business Services"]
        s_ai["AiAllocationEngine"]
        s_cart["GroupCartService"]
        s_order["OrderFulfillmentService"]
        s_kds["KdsStationDispatcher"]
        s_table["TableStateMachineService"]
        s_bill["PayAtTableService"]
        s_audit["SecurityAuditService"]
        s_chat["AiChatbotService"]
        s_menu["MenuAvailabilityService"]
    end

    subgraph DataAccess["Data Access & Triggers"]
        repo["Repositories (node-postgres pg)"]
        triggers["PostgreSQL 16 Triggers
• trg_check_item_cancellation
• trg_audit_order_item_cancellation
• trg_enforce_audit_immutability
• trg_table_dirty_after_payment"]
    end

    c_res --> s_ai
    c_sess --> s_table
    ws_cart --> s_cart
    c_ord --> s_order
    c_kds --> s_kds
    c_con --> s_table
    c_inv --> s_bill
    c_aud --> s_audit
    c_chat --> s_chat
    c_menu --> s_menu
    c_admin --> s_audit

    s_ai --> repo
    s_order --> repo
    s_kds --> repo
    s_table --> repo
    s_bill --> repo
    s_audit --> repo
    s_chat --> repo
    s_menu --> repo

    repo --> triggers
```

---

## 4. Thiết Kế Cơ Sở Dữ Liệu & Hợp Đồng Giao Diện Lập Trình (Database Diagrams & OpenAPI 3.0 Contract)

### 4.1 Thiết Kế Cơ Sở Dữ Liệu (Database Diagrams & Triggers)

Hệ thống sử dụng **PostgreSQL 16** với 14 bảng quan hệ chuẩn hóa 3NF, 11 kiểu ENUMs và bộ 4 Database Triggers độc lập đảm bảo toàn vẹn giao dịch và phòng chống gian lận:

#### Sơ Đồ Quan Hệ Thực Thể Toàn Diện (ERD):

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

#### Bộ 4 Database Triggers Tự Động Hóa Vận Hành:
1. **`trg_check_item_cancellation` (BEFORE UPDATE ON order_items):** Chặn thực khách tự hủy món đã chuyển sang `COOKING` (chỉ nhân viên `STAFF` có lý do giải trình mới được can thiệp), chặn mọi thao tác hủy món đã `READY`/`SERVED`, bắt buộc có tác nhân và lý do hủy.
2. **`trg_audit_order_item_cancellation` (AFTER UPDATE ON order_items):** Tự động snapshot dữ liệu JSONB cũ/mới và ghi lại vào bảng `audit_logs` (ghi rõ `actor_type: GUEST` hoặc `STAFF`, lý do và thời gian).
3. **`trg_enforce_audit_immutability` (BEFORE UPDATE OR DELETE / TRUNCATE ON audit_logs):** Cấm tuyệt đối mọi thao tác sửa, xóa hoặc truncate dữ liệu trên bảng nhật ký kiểm toán, bảo vệ tính bất biến để phục vụ hậu kiểm.
4. **`trg_table_dirty_after_payment` (AFTER UPDATE ON invoices):** Ngay khi hóa đơn thanh toán tại bàn được xác nhận `PAID` qua VietQR Webhook, tự động chuyển bàn ăn sang trạng thái ⚫ `DIRTY`, đóng phiên bàn và các đợt gọi món, hoàn tất phiếu đặt bàn (`COMPLETED`); tầng ứng dụng sau đó đẩy thông báo dọn bàn cho nhân viên.

> Các sự kiện kiểm toán không gắn với hủy món (phạt/hoàn cọc, chuyển bàn, thanh toán, đổi cấu hình) do `SecurityAuditService` ghi trong cùng transaction; Trigger 3 bảo vệ bất biến cho mọi bản ghi.

📂 **Xem chi tiết Từ điển dữ liệu 14 bảng & Mã nguồn Triggers:** [docs/DATABASE.md](./docs/DATABASE.md)  
📂 **Xem Lược đồ dữ liệu chuẩn hóa DBML:** [docs/architecture/schema.dbml](./docs/architecture/schema.dbml)

---

### 4.2 Hợp Đồng Giao Diện Lập Trình (OpenAPI 3.0 Contract)

Toàn bộ hệ thống giao tiếp qua 35 RESTful endpoint chuẩn **OpenAPI 3.0.3**, với 3 cơ chế xác thực: JWT cho nhân sự (RBAC 5 vai trò), `X-Table-Token` từ mã QR bàn cho khách (chốt đơn bắt buộc **Host OTP**), và chữ ký HMAC cho webhook ngân hàng:

| Nhóm API Endpoints | Phương Thức & Đường Dẫn (`/api/v1`) | Ý Nghĩa Nghiệp Vụ Tự Động Hóa |
| :--- | :--- | :--- |
| **Xác thực & Quản trị** | `POST /auth/login`, `GET /auth/me`<br>`GET`/`POST /admin/users`, `PATCH /admin/users/{id}`<br>`GET /admin/settings`, `PUT /admin/settings/{key}` | Cấp JWT cho nhân sự, RBAC 5 vai trò; Admin cấu hình ngưỡng cọc, mốc AI, No-Show, VAT. |
| **Sơ Đồ Sàn 2D** | `GET /areas`, `GET /tables`<br>`PATCH /tables/{id}/status`, `POST /tables/{id}/clean` | Giám sát 4 màu trạng thái; Quản lý can thiệp có lý do; Nhân viên xác nhận dọn bàn DIRTY → AVAILABLE. |
| **Đặt Bàn, Cọc & AI** | `POST /chatbot/messages`<br>`POST /reservations`, `GET /reservations/{bookingCode}`<br>`POST /reservations/{bookingCode}/cancel`, `PATCH /reservations/{id}/allocate` | Chatbot tư vấn; tạo phiếu kèm Host OTP và VietQR cọc; AI tự xếp bàn ở T-60, Quản lý có thể ghi đè. |
| **Phiên Bàn (Quét QR)** | `GET /sessions/current`<br>`POST /sessions/walk-in`, `POST /sessions/check-in` | Ai quét QR cũng xem được Menu/Order List; chủ bàn nhập Host OTP (hoặc khách vãng lai nhập SĐT) để mở hóa đơn chung của bàn. |
| **Gọi Món & Hủy Món** | `POST /orders/submit`<br>`POST /orders/items/{itemId}/cancel`<br>`POST /orders/items/{itemId}/staff-cancel` | Host nhập OTP chốt giỏ hàng nhóm gửi bếp, món cộng dồn vào hóa đơn chung; khách tự hủy món PENDING (trừ khỏi hóa đơn); nhân viên hủy món COOKING có PIN và lý do. |
| **Trạm Bếp KDS & Menu** | `GET /kds/items`, `PATCH /kds/items/{itemId}/status`<br>`GET /menu`, `POST`/`PUT /menu/items`, `PATCH /menu/items/{id}/availability` | KDS 1-chạm COOKING/READY, nhân viên báo SERVED; báo hết món tức thì tới mọi thiết bị khách. |
| **Chuông Gọi Phục Vụ** | `POST /service-calls`, `GET /service-calls`, `PATCH /service-calls/{id}` | Khách bấm chuông theo loại yêu cầu; Staff App tiếp nhận và hoàn tất. |
| **Pay-at-Table & Webhook** | `GET /invoices/preview/{sessionId}`, `POST /invoices/checkout`<br>`POST /invoices/reopen`, `POST /payments/webhook` | Chốt hóa đơn chung của bàn (mở lại được để gọi thêm trước khi chuyển khoản), VAT 8% trên giá trị đầy đủ rồi trừ 100% cọc; VietQR động; Webhook xác nhận cọc và hóa đơn. |
| **Điều Hành & Kiểm Toán** | `GET /dashboard/kpi`, `GET /audit/logs` | Đo tỷ lệ tự phục vụ, thời gian ra món; tra cứu vết kiểm toán bất biến. |

Kênh thời gian thực Socket.io: `cart_updated`, `item_status_changed`, `menu_availability_changed`, `service_call_created`, `table_status_changed`, `invoice_updated`.

📂 **Xem tài liệu đặc tả chi tiết OpenAPI 3.0 Contract:** [docs/api/openapi.yaml](./docs/api/openapi.yaml)

---

## 5. Cấu Trúc Thư Mục Frontend & Backend (Frontend and Backend Folder Structures)

Mã nguồn hệ thống SmartRestaurant được tổ chức theo kiến trúc Monorepo phân tách rõ ràng giữa Frontend (Client-side), Backend (API Server & Background Workers) và Cơ sở dữ liệu (Database Scripts):

```text
restaurant-manager/
├── src/                                  # Mã nguồn chính thức của hệ thống
│   ├── frontend/                         # Cổng Web & Mobile App (React 18 + Vite)
│   │   ├── index.html                    # File HTML gốc
│   │   ├── package.json                  # Dependencies: react, vite, lucide-react, socket.io-client
│   │   ├── vite.config.js                # Cấu hình máy chủ phát triển Vite
│   │   └── src/
│   │       ├── main.jsx                  # Điểm khởi chạy React DOM
│   │       ├── App.jsx                   # Component điều hướng chính
│   │       ├── index.css                 # Hệ thống Design Tokens & CSS toàn cục
│   │       ├── components/               # Các UI components tái sử dụng (Button, Modal, Card, QRScanner)
│   │       └── features/                 # Modular Domain Features:
│   │           ├── booking-portal/       # Trải nghiệm 1-Page & AI Chatbot tư vấn cho khách
│   │           ├── scan-to-order/        # Khách quét QR xem menu/order list mở, Host OTP, Giỏ hàng nhóm
│   │           ├── pay-at-table/         # Khách tự thanh toán tại bàn (Pre-bill, trừ 100% cọc, VietQR)
│   │           ├── kitchen-kds/          # Màn hình trạm bếp 1-chạm (COOKING / READY)
│   │           ├── staff-concierge/      # Trợ lý phục vụ: Chuông gọi phục vụ thông minh & Dọn bàn DIRTY
│   │           ├── floor-map-2d/         # Sơ đồ mặt bằng kiến trúc 2D (4 trạng thái màu realtime)
│   │           └── manager-dashboard/    # Dashboard KPI điều hành ca trực & AI Metrics
│   │
│   ├── backend/                          # Máy chủ dịch vụ (Node.js 20 LTS + Express 4)
│   │   ├── server.js                     # Điểm khởi chạy HTTP Server & WebSocket
│   │   ├── package.json                  # Dependencies: express, pg, socket.io, jsonwebtoken, bcryptjs
│   │   ├── .env.example                  # Mẫu biến môi trường (PORT, DATABASE_URL, JWT_SECRET, AI_API_KEY)
│   │   └── src/
│   │       ├── config/                   # Cấu hình kết nối CSDL PostgreSQL & Socket.io
│   │       ├── controllers/              # Điều phối logic nghiệp vụ:
│   │       │   ├── authController.js     # Xác thực JWT & phân quyền RBAC
│   │       │   ├── chatbotController.js  # Tích hợp AI Chatbot tư vấn thực đơn
│   │       │   ├── reservationController.js # Đặt bàn, cọc VietQR & quản lý vé BK-xxxx
│   │       │   ├── sessionController.js  # Quản lý phiên bàn `table_sessions` & xác thực Host OTP
│   │       │   ├── orderController.js    # Giỏ hàng nhóm, gửi bếp & khách tự hủy món PENDING
│   │       │   ├── kdsController.js      # Trạm bếp KDS cập nhật COOKING / READY
│   │       │   ├── serviceCallController.js # Chuông gọi phục vụ thông minh
│   │       │   ├── paymentController.js  # Pay-at-table, webhook VietQR & xuất e-receipt
│   │       │   ├── floorMapController.js # Sơ đồ bàn 2D & chuyển màu trạng thái sàn
│   │       │   ├── menuController.js     # Quản lý thực đơn, giá & bật/tắt hết món
│   │       │   ├── dashboardController.js# Thống kê doanh thu, tỷ lệ tự phục vụ & tốc độ ra món
│   │       │   ├── auditController.js    # Tra cứu nhật ký kiểm toán bất biến
│   │       │   └── adminController.js    # Quản trị tài khoản, RBAC & tham số system_settings
│   │       ├── sockets/                  # Socket.io gateway: giỏ hàng nhóm, KDS, sơ đồ 2D
│   │       ├── workers/                  # Tiến trình nền tự động (Background Jobs):
│   │       │   ├── aiTableAllocator.js   # Thuật toán AI phân bổ bàn tối ưu lấp đầy
│   │       │   └── noShowReleaser.js     # Cron job tự động phạt cọc & nhả bàn khi quá 20 phút
│   │       ├── middlewares/              # Kiểm soát bảo mật, Auth Token, Session OTP Validator
│   │       └── routes/                   # Khai báo tuyến đường RESTful API v1
│   │
│   └── database/                         # Kịch bản cơ sở dữ liệu PostgreSQL
│       ├── schema.sql                    # Kịch bản DDL tạo 14 bảng & 11 ENUM types
│       ├── triggers.sql                  # Triggers ràng buộc hủy món COOKING & Audit Log bất biến
│       └── sample_data.sql               # Dữ liệu hạt giống (Seed Data) phòng bàn và thực đơn
│
└── docs/                                 # Toàn bộ tài liệu kỹ thuật & tài nguyên thiết kế
```

📂 **Xem chi tiết Quy chuẩn cấu trúc thư mục toàn dự án:** [docs/07-folder-structure.md](./docs/07-folder-structure.md)

---

## 6. Thiết Kế Chi Tiết Lớp & Luồng Tuần Tự (Detailed Class and Sequence Design)

Nhằm chuẩn bị hoàn chỉnh cho giai đoạn hiện thực hóa mã nguồn (Code Implementation), toàn bộ kiến trúc mã nguồn và các luồng tương tác tuần tự thời gian thực được đặc tả chi tiết tại tài liệu thiết kế sâu:

---

### 6.1 C4 Level 4 — Code Collaboration

Mô hình hóa sự cộng tác giữa các lớp nghiệp vụ cốt lõi (Services, Repositories, Handlers) trong việc giải quyết bài toán quản lý dòng tiền và chi phí thất thoát:

* **L4.1 Income Management (Quản Lý Doanh Thu & Thu Tiền):**
  * Tự động tính toán và sinh mã thanh toán VietQR động cho tiền cọc giữ chỗ phòng VIP/đoàn đông.
  * Tổng hợp bảng kê thanh toán trực tiếp (Pre-bill) tại bàn, tự động khấu trừ 100% số tiền đã cọc từ trước.
  * Tiếp nhận Webhook thanh toán từ ngân hàng, hoàn tất hóa đơn điện tử e-receipt và kích hoạt trạng thái xoay vòng bàn.

* **L4.2 Expense Management (Quản Lý Chi Phí & Kiểm Soát Thất Thoát):**
  * Kiểm soát chi phí nguyên liệu trạm bếp khi phát sinh yêu cầu hủy món (phân định rõ món `PENDING` khách tự hủy không hao hụt chi phí $\leftrightarrow$ món `COOKING` nhân viên phải giải trình lý do).
  * Xử lý phạt cọc 100% đối với các ca No-Show quá 20 phút để bù đắp chi phí cơ hội giữ chỗ của nhà hàng.
  * Tự động đẩy dữ liệu sang `audit_logs` thông qua Database Trigger để ngăn chặn triệt để hành vi gian lận hoặc thất thoát tài chính nội bộ.

---

### 6.2 Core Class Diagrams (Sơ Đồ Lớp Cốt Lõi)

Hệ thống tổ chức theo các cụm Domain Model hướng đối tượng độc lập:
1. **Authentication & Authorization:** Quản trị danh tính người dùng `User`, vai trò `Role`, phân quyền RBAC và phiên đăng nhập JWT.
2. **Reservation & Soft Preference:** Thực thể đơn đặt bàn `Reservation`, khu vực `Area`, ưu tiên mềm và thuật toán `AiAllocationEngine`.
3. **Table Session & Group Cart:** Thực thể phiên bàn `TableSession`, token bảo mật `Host OTP`, phòng giỏ hàng nhóm WebSocket.
4. **Order Fulfillment & Kitchen KDS:** Thực thể đơn hàng `Order`, đĩa món `OrderItem`, danh mục `MenuItem`, bộ điều phối trạm `StationDispatcher`.
5. **Billing & VietQR Pay-at-Table:** Thực thể hóa đơn `Invoice`, cấn trừ cọc `DepositEngine`, cổng xử lý thanh toán `PaymentService`.
6. **Security Audit & Automated Triggers:** Thực thể nhật ký `AuditLog`, yêu cầu phục vụ `ServiceCall`, bộ lắng nghe sự kiện an ninh.

---

### 6.3 Sequence Diagrams (Sơ Đồ Tuần Tự)

Quy trình vận hành tương tác tuần tự thời gian thực được mô hình hóa qua các kịch bản chuẩn:
1. **Online Booking & Dynamic VietQR Deposit:** Khách đặt bàn $\rightarrow$ Tính cọc $\rightarrow$ Quét VietQR $\rightarrow$ Webhook ngân hàng $\rightarrow$ SMS mã bàn & Host OTP.
2. **Scan-to-Order & Host OTP Submission:** Khách quét QR mở Menu/Order list $\rightarrow$ Nhóm cùng chọn món realtime $\rightarrow$ Host nhập OTP chốt gửi bếp.
3. **Kitchen KDS 1-Touch Fulfillment:** Bếp nhận đơn theo trạm $\rightarrow$ Chạm 1 `COOKING` (khóa tự hủy của khách) $\rightarrow$ Chạm 2 `READY` (báo ra món).
4. **Pay-at-Table & Table Turnover:** Khách yêu cầu Pre-bill (khấu trừ cọc) $\rightarrow$ Quét VietQR $\rightarrow$ Thanh toán thành công $\rightarrow$ Bàn chuyển ⚫ `DIRTY` $\rightarrow$ Nhân viên dọn xong về 🟢 `AVAILABLE`.
5. **Customer Cancellation vs Staff Intervention:** Xử lý rẽ nhánh an toàn giữa tự hủy món `PENDING` và can thiệp hủy món `COOKING` kèm lý do.
6. **Auto-Release on No-Show:** Tiến trình nền Cron quét tự động $\rightarrow$ Phạt cọc đơn trễ quá 20 phút $\rightarrow$ Nhả bàn trống cho khách khác.

📂 **Xem chi tiết Toàn bộ Sơ đồ Lớp & Sơ đồ Tuần tự:** [docs/10-detailed-design.md](./docs/10-detailed-design.md)
---

## 7. Danh Mục Tài Liệu Kỹ Thuật Chi Tiết

Mọi đặc tả chi tiết đã được cập nhật đồng bộ trong thư mục `docs/`:

* [01 — Bối Cảnh Nghiệp Vụ & Phạm Vi Dự Án (01-scope.md)](./docs/01-scope.md)
* [02 — Danh Mục Tính Năng Chi Tiết (02-features.md)](./docs/02-features.md)
* [03 — Đặc Tả 21 Ca Sử Dụng & Sơ Đồ Use Case (03-use-cases.md)](./docs/03-use-cases.md)
* [04 — Kiến Trúc Thông Tin & UX Flow 5 Phân Hệ (04-information-architecture.md)](./docs/04-information-architecture.md)
* [05 — Mô Hình Dữ Liệu & Máy Trạng Thái Tự Động (05-data-model.md)](./docs/05-data-model.md)
* [06 — 14 Bộ Tiêu Chí Nghiệm Thu BDD Given-When-Then (06-acceptance-criteria.md)](./docs/06-acceptance-criteria.md)
* [07 — Cấu Trúc Thư Mục Toàn Dự Án (07-folder-structure.md)](./docs/07-folder-structure.md)
* [08 — Danh Mục 21 User Stories Chuẩn INVEST (08-invest-requirements.md)](./docs/08-invest-requirements.md)
* [09 — Kế Hoạch Sẵn Sàng Triển Khai & Lộ Trình 2 Giai Đoạn (09-step-7-readiness.md)](./docs/09-step-7-readiness.md)
* [10 — Thiết Kế Chi Tiết Lớp & Luồng Tuần Tự (10-detailed-design.md)](./docs/10-detailed-design.md)
* [Đặc Tả Cơ Sở Dữ Liệu PostgreSQL 16 & Triggers (DATABASE.md)](./docs/DATABASE.md)
* [Đặc Tả Hợp Đồng Giao Diện Lập Trình (openapi.yaml)](./docs/api/openapi.yaml)
* [11 Quy Tắc Nghiệp Vụ Cốt Lõi (business-rules.md)](./docs/requirements/business-rules.md)
* [Ma Trận Truy Vết Yêu Cầu RTM (rtm.md)](./docs/traceability/rtm.md)
* [Lược Đồ DBML Chuẩn Hóa (schema.dbml)](./docs/architecture/schema.dbml)
