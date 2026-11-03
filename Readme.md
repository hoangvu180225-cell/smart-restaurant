# SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động

SmartRestaurant là hệ sinh thái tự động hóa vận hành nhà hàng khép kín, ứng dụng AI để tối ưu hóa công suất lấp đầy sàn và trao quyền tự phục vụ (Self-Service) trọn vẹn cho thực khách. Hệ thống giải quyết triệt để 3 điểm nghẽn lớn của quy trình phục vụ truyền thống bằng sự kết hợp liền mạch giữa: **AI Booking Chatbot tư vấn**, **Thuật toán AI phân bổ bàn tự động (AI Table Allocation Engine)**, **Quét QR xem Menu & Order List mở tại bàn**, **Bảo mật chốt đơn bằng Host OTP**, **Giỏ hàng nhóm thời gian thực (Collaborative Group Cart)**, **Màn hình trạm bếp 1-chạm (Kitchen Display System - KDS)**, **Quy tắc hủy món phân tầng thông minh**, **Tự thanh toán tại bàn (Pay-at-Table cấn trừ 100% cọc)**, và **Cơ chế lưu vết kiểm toán bất biến (Immutable Audit Trail) ở tầng PostgreSQL Trigger**.

---

## 1. Yêu Cầu Nghiệp Vụ — Use Cases, INVEST Stories & Tiêu Chí Nghiệm Thu (Acceptance Criteria)

Tập yêu cầu định nghĩa các mục tiêu SmartRestaurant cần đạt được, giá trị tự động hóa mang lại và các tiêu chí nghiệm thu có thể kiểm chứng được trong dịch vụ hàng ngày. Toàn bộ yêu cầu chức năng được cấu trúc thành 21 ca sử dụng (Use Cases), kiểm chứng theo tiêu chuẩn Agile INVEST và phân định ranh giới theo ma trận phân quyền dựa trên vai trò (RBAC).

### 1.1 Bối Cảnh Thực Tế & 3 Nỗi Đau Vận Hành Cốt Lõi (Problem Statement)

1. **Đặt bàn thủ công:**  
   Gây khó khăn và quá tải cho quản lý trong việc theo dõi, sắp xếp lịch đặt và kiểm soát lượng khách, đặc biệt là vào những khung giờ cao điểm đông khách.
2. **Gọi món chậm trễ và sai lệch:**  
   Quy trình ghi order bằng giấy khiến nhân viên mất nhiều thời gian di chuyển, đồng thời làm chậm quá trình đồng bộ thông tin đơn hàng xuống bộ phận bếp, ảnh hưởng trực tiếp đến tốc độ lên món cho thực khách.
3. **Quản lý phân tán và thiếu đồng bộ:**  
   Thiếu dữ liệu thời gian thực về trạng thái bàn. Quản lý ca không nắm bắt được tức thời tình trạng bàn nào đang có khách, bàn nào sắp đến giờ đặt hoặc đang chờ dọn vệ sinh, làm giảm tốc độ xoay vòng lượt khách tiếp theo.

### 1.2 Sơ Đồ Tư Duy Sản Phẩm (Product Mind Map)

![SmartRestaurant Mindmap](./docs/mindmap.png)

---

### 1.3 INVEST requirements

The V1 backlog includes 21 user stories mapped 1-to-1 to 21 use cases. These stories cover AI booking chatbot, table reservations with soft preferences, dynamic VietQR deposits, AI table allocation, open QR menu & order list access, walk-in check-in, collaborative group cart, Host OTP order submission, kitchen display system (KDS), dish cancellation, smart service bell, pay-at-table with 100% deposit deduction, table cleaning, auto-release on no-show, 2D floor map, menu management, executive dashboard, immutable audit logs, audit investigation, and user administration. Before a user story is ready for development, it is checked using the INVEST criteria.

#### Danh Mục 21 User Stories (V1 Backlog):

| Mã US | Tác Nhân (Role) | Câu Chuyện Người Dùng (User Story Format: As a... I want... So that...) | Ánh Xạ UC |
| :--- | :--- | :--- | :---: |
| **US01** | Thực khách | Là thực khách, tôi muốn trò chuyện với Chatbot AI để nhận gợi ý món ăn, không gian và khung giờ vắng phù hợp. | UC01 |
| **US02** | Thực khách | Là khách hàng, tôi muốn đăng ký đặt bàn và chọn vị trí ưu tiên mềm để AI sắp xếp theo sở thích của tôi. | UC02 |
| **US03** | Khách đoàn/VIP | Là khách đi đoàn đông ($\ge 6$) hoặc phòng VIP, tôi muốn thanh toán cọc VietQR tự động để giữ chỗ chắc chắn. | UC03 |
| **US04** | Hệ thống AI | Là hệ thống AI, tôi muốn tự động phân bổ bàn trước 60 phút và gửi SMS Host OTP để tối đa hóa công suất sàn. | UC04 |
| **US05** | Thực khách | Là khách tại bàn (hoặc người đến trước), tôi muốn quét QR để xem ngay Menu và Order List mà không bị chặn bởi mật khẩu. | UC05 |
| **US06** | Khách vãng lai | Là khách vãng lai, tôi muốn quét QR bàn trống để hệ thống kiểm tra lịch và kích hoạt phiên ăn tức thì. | UC06 |
| **US07** | Khách cùng bàn | Là thành viên cùng bàn, tôi muốn tham gia Giỏ hàng nhóm thời gian thực để cùng bạn bè chọn món trên điện thoại riêng. | UC07 |
| **US08** | Chủ bàn (Host) | Là chủ bàn, tôi muốn nhập mã Host OTP để chốt đơn gửi bếp, tránh người ngoài quét trộm QR phá hoại làm phát sinh bill. | UC08 |
| **US09** | Đầu bếp | Là đầu bếp, tôi muốn nhận order theo trạm trên màn hình KDS và chạm 1-chạm để chuyển trạng thái COOKING và READY. | UC09 |
| **US10** | Khách hàng | Là khách hàng, tôi muốn tự do bấm hủy món đang ở trạng thái PENDING để đổi món khác mà không cần gọi bồi bàn. | UC10 |
| **US11** | Khách hàng | Là khách hàng, tôi muốn gọi nhân viên hỗ trợ khi muốn hủy món đang COOKING để kiểm tra với bếp trước khi hủy. | UC11 |
| **US12** | Khách hàng | Là khách hàng, tôi muốn bấm chuông gọi phục vụ thông minh để yêu cầu đá, khăn lạnh, gia vị trực tiếp từ điện thoại. | UC12 |
| **US13** | Khách hàng | Là khách hàng, tôi muốn tự thanh toán tại bàn (Pay-at-table) được khấu trừ 100% tiền cọc và quét VietQR động. | UC13 |
| **US14** | Nhân viên sàn | Là nhân viên phục vụ, tôi muốn nhận danh sách bàn DIRTY và bấm nút xác nhận dọn xong để đưa bàn về AVAILABLE. | UC14 |
| **US15** | Hệ thống Cron | Là hệ thống tự động, tôi muốn tự động phạt 100% cọc và nhả bàn khi khách trễ hẹn quá 20 phút (No-Show). | UC15 |
| **US16** | Quản lý / Phục vụ| Là nhân viên, tôi muốn quan sát sơ đồ mặt bằng 2D thời gian thực với 4 màu trạng thái để nắm bắt nhịp độ phục vụ. | UC16 |
| **US17** | Đầu bếp / Quản lý| Là đầu bếp/quản lý, tôi muốn chạm 1 nút để báo hết món tức thì trên toàn bộ Web App của khách khi thiếu nguyên liệu. | UC17 |
| **US18** | Quản lý nhà hàng | Là quản lý, tôi muốn xem Dashboard KPI doanh thu và đo lường tỷ lệ tự phục vụ (Self-service rate) của khách hàng. | UC18 |
| **US19** | Hệ thống CSDL | Là hệ thống, tôi muốn PostgreSQL Trigger tự động ghi nhật ký bất biến khi phát sinh hành vi nhạy cảm (hủy món, hoàn tiền). | UC19 |
| **US20** | Quản lý / Auditor| Là quản lý, tôi muốn tra cứu nhật ký kiểm toán bất biến để rà soát các hành vi hủy món và ngăn chặn gian lận nội bộ. | UC20 |
| **US21** | Quản trị viên | Là Admin, tôi muốn quản trị tài khoản người dùng, phân quyền RBAC và cấu hình các tham số ngưỡng cọc / thuật toán AI. | UC21 |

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
| **AI Phân bổ bàn tự động** | Cấu hình AI | Xem kết quả | Bị chặn | Bị chặn | Nhận thông báo SMS |
| **Quét QR xem Menu & Order List bàn** | Toàn quyền | Toàn quyền | Hỗ trợ mở | Bị chặn | **Bất kỳ ai quét QR đều xem được (Không cần OTP)** |
| **Thêm món vào Giỏ hàng nhóm** | Toàn quyền | Toàn quyền | Hỗ trợ order | Bị chặn | Mọi người cùng bàn tự do thêm món |
| **Chốt đơn gửi bếp (Submit Order)** | Toàn quyền | Toàn quyền | Hỗ trợ chốt | Bị chặn | **Bắt buộc nhập đúng Host OTP (Chủ bàn duyệt)** |
| **KDS nhận nấu (`COOKING`) & báo xong**| Toàn quyền | Toàn quyền | Bị chặn | **Toàn quyền trạm bếp** | Bị chặn |
| **Tự hủy món đang `PENDING`** | Toàn quyền | Toàn quyền | Bị chặn | Bị chặn | **Khách tự do bấm hủy 100%** |
| **Hủy món đang nấu `COOKING`** | Toàn quyền | Toàn quyền | **Xác nhận với bếp (Cần lý do)**| Bị chặn | **Bị khóa — Phải gọi nhân viên** |
| **Chuông gọi phục vụ thông minh** | Xem log | Xem log | **Nhận rung chuông** | Bị chặn | **Khách bấm gọi trên Web** |
| **Pay-at-Table (Trừ 100% cọc)** | Toàn quyền | Toàn quyền | Thu tiền mặt nếu lỗi | Bị chặn | **Khách tự quét VietQR tại bàn** |
| **Xác nhận đã dọn xong bàn `DIRTY`**| Toàn quyền | Toàn quyền | **Chạm nút hoàn tất dọn** | Bị chặn | Bị chặn |
| **Tra cứu Nhật ký kiểm toán bất biến**| Toàn quyền | Toàn quyền | Bị chặn | Bị chặn | Bị chặn |

---

## 2. Kiến Trúc Thông Tin & Trải Nghiệm Giao Diện Người Dùng (Information Architecture & UI/UX)

SmartRestaurant tổ chức kiến trúc thông tin phân tán theo thời gian thực (Real-time Distributed IA) kết nối liền mạch 5 phân hệ vận hành. Toàn bộ trải nghiệm được thiết kế theo triết lý **Zero-Friction** (không rào cản truy cập), **Single-Source-of-Truth** (dữ liệu đồng bộ tức thì qua WebSocket), và **Automation-First** (hệ thống tự động kích hoạt thay vì chờ nhân viên thao tác thủ công).

📂 **Xem chi tiết Bản đồ Kiến trúc Thông tin & Đặc tả Luồng UI/UX:** [docs/04-information-architecture.md](./docs/04-information-architecture.md)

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
   * **Khách Vãng Lai Check-in:** Khách vào bàn trống `AVAILABLE` (trống $\ge 90$ phút) có thể quét QR kích hoạt phiên ăn tức thì chỉ bằng số điện thoại.
   * **Giỏ Hàng Nhóm Thời Gian Thực (Collaborative Group Cart):** Mọi thành viên cùng bàn tự do chọn món, thêm ghi chú trên máy cá nhân và thấy giỏ hàng của nhau cập nhật qua WebSocket.
   * **Host OTP Chốt Đơn Gửi Bếp:** Duy nhất chủ bàn (người giữ mã Host OTP) mới có quyền bấm duyệt chốt đơn chuyển xuống bếp, ngăn chặn triệt để hành vi quét trộm làm sai lệch bill.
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

### 2.3 Bộ Sưu Tập Nguyên Mẫu Giao Diện (UI Prototype Gallery)

> [!TIP]
> Bạn có thể cập nhật các ảnh chụp màn hình hoặc mockup Figma thực tế vào các khung hiển thị bên dưới. Hệ thống đã cấu hình sẵn đường dẫn tương thích với thư mục `docs/images/`.

#### 📱 1. Cổng Khách Hàng, Đặt Bàn & AI Chatbot (Customer Portal)
Giao diện đặt bàn trực tuyến tích hợp AI tư vấn khẩu vị, lựa chọn vị trí ưu tiên mềm và sinh vé điện tử `BK-xxxx`:

![Giao diện Trang chủ & Đặt bàn](./docs/images/HomePage.png)
*Hình 2.1: Trang chủ và cổng đặt bàn tự động SmartRestaurant.*

![Phiếu Đặt Bàn & Xác Thực](./docs/images/Self_book.png)
*Hình 2.2: Phiếu đặt bàn tự phục vụ và xác nhận thông tin.*

---

#### 🛎️ 2. Trợ Lý Phục Vụ Sàn Di Động (Staff Concierge & Mobile POS)
Ứng dụng di động dành cho nhân viên phục vụ nhận cảnh báo chuông gọi thông minh, hỗ trợ gọi món và xác nhận dọn dẹp bàn `DIRTY`:

![Staff Concierge App](./docs/images/Mobile_Waiter_POS.png)
*Hình 2.3: Giao diện Trợ lý phục vụ sàn và xác nhận trạng thái bàn.*

---

#### 📊 3. Bảng Điều Hành Quản Lý & Dashboard KPI (Manager Console)
Hệ thống giám sát sơ đồ mặt bằng 2D thời gian thực và đo lường các chỉ số vận hành tự động hóa:

![Executive Dashboard](./docs/images/Dashboard.png)
*Hình 2.4: Bảng điều hành quản lý doanh thu, sơ đồ bàn và tỷ lệ tự phục vụ.*

---

#### 🍳 4. Màn Hình Trạm Bếp KDS & Gọi Món Tại Bàn (KDS & Scan-to-Order)
*(Mục chờ ảnh bổ sung: Chèn ảnh giao diện Gọi món nhóm qua QR hoặc Trạm bếp KDS vào bên dưới)*

```markdown
<!-- Dán đường dẫn ảnh Prototype KDS / Scan-to-Order tại đây: -->
<!-- ![Màn hình Gọi món QR & KDS Bếp](./docs/images/Scan_Order_KDS.png) -->
```

---

## 3. Kiến Trúc Cơ Sở Dữ Liệu & Database Triggers (PostgreSQL 16)

Hệ thống sử dụng **PostgreSQL 16** với 13 bảng quan hệ chuẩn hóa 3NF, 10 kiểu ENUMs và các Database Triggers độc lập đảm bảo an toàn giao dịch:

### 3.1 Sơ Đồ Quan Hệ Thực Thể (ERD)

```mermaid
erDiagram
    branches ||--o{ areas : "has"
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
    orders ||--|| invoices : "settles"
    table_sessions ||--o{ audit_logs : "audits_session"
    users ||--o{ audit_logs : "performed_by_staff"
```

### 3.2 Bộ Ba Trigger Kiểm Toán & Ràng Buộc Hủy Món
1. **`trg_check_item_cancellation` (BEFORE UPDATE ON order_items):** Chặn đứng mọi nỗ lực của thực khách tự ý hủy món khi món đã chuyển sang `COOKING` (chỉ cho phép khi người thực hiện có quyền `STAFF`).
2. **`trg_audit_order_item_cancellation` (AFTER UPDATE ON order_items):** Tự động ghi lại toàn bộ thông tin hủy món vào `audit_logs` (ghi rõ `actor_type: GUEST` hoặc `STAFF`, dữ liệu cũ/mới dạng JSONB và lý do thao tác).
3. **`trg_enforce_audit_immutability` (BEFORE UPDATE OR DELETE ON audit_logs):** Cấm hoàn toàn mọi lệnh `UPDATE` và `DELETE` trên bảng audit logs để đảm bảo dữ liệu kiểm toán là bất biến.

---

## 4. Lộ Trình Triển Khai 4 Chặng (Implementation Increments)

| Chặng | Tên Chặng | Trọng Tâm Bàn Giao | Năng Lực Nghiệm Thu |
| :---: | :--- | :--- | :--- |
| **Chặng 1** | **Nền Tảng CSDL & Sơ Đồ Bàn 2D** | CSDL 13 bảng, Triggers kiểm toán, Xác thực RBAC/JWT, Component Sơ đồ mặt bằng kiến trúc 2D máy trạng thái 4 màu. | Kiểm thử thành công Triggers hủy món và sơ đồ bàn hiển thị đúng tọa độ. |
| **Chặng 2** | **AI Đặt Bàn & Tối Ưu Xếp Chỗ** | Cổng khách 1-Page, AI Chatbot tư vấn, Cọc VietQR động, AI Table Allocation Engine, Cron Worker tự động phạt No-show. | Khách chat với AI, đặt cọc VietQR, AI tự gán bàn tối ưu và gửi SMS Host OTP. |
| **Chặng 3** | **Scan-to-Order & KDS Trạm Bếp** | Quét QR xem menu & order list mở, Host OTP chốt đơn, Giỏ hàng nhóm realtime, KDS Bếp 1-chạm, Khách tự hủy món `PENDING`. | Mọi người cùng bàn cùng chọn món nháp, chỉ Host nhập OTP mới gửi bếp; KDS nhận `COOKING` khóa tự hủy. |
| **Chặng 4** | **Pay-at-Table & Staff Concierge** | Pay-at-Table trừ 100% cọc qua VietQR Webhook, E-Receipt, Staff Concierge App (chuông gọi thông minh & dọn bàn), Executive Dashboard. | Khách tự thanh toán tại bàn thành công $\rightarrow$ bàn chuyển ⚫ `DIRTY` $\rightarrow$ nhân viên dọn xong về 🟢 `AVAILABLE`. |

---

## 5. Danh Mục Tài Liệu Kỹ Thuật Chi Tiết

Mọi đặc tả chi tiết đã được cập nhật đồng bộ trong thư mục `docs/`:

* [01 — Bối Cảnh Nghiệp Vụ & Phạm Vi Dự Án (01-scope.md)](./docs/01-scope.md)
* [02 — Danh Mục Tính Năng Chi Tiết (02-features.md)](./docs/02-features.md)
* [03 — Đặc Tả 21 Ca Sử Dụng & Sơ Đồ Use Case (03-use-cases.md)](./docs/03-use-cases.md)
* [04 — Kiến Trúc Thông Tin & UX Flow 5 Phân Hệ (04-information-architecture.md)](./docs/04-information-architecture.md)
* [05 — Mô Hình Dữ Liệu & Máy Trạng Thái Tự Động (05-data-model.md)](./docs/05-data-model.md)
* [06 — Tiêu Chí Nghiệm Thu BDD Given-When-Then (06-acceptance-criteria.md)](./docs/06-acceptance-criteria.md)
* [07 — Cấu Trúc Thư Mục Toàn Dự Án (07-folder-structure.md)](./docs/07-folder-structure.md)
* [08 — Danh Mục 20 User Stories Chuẩn INVEST (08-invest-requirements.md)](./docs/08-invest-requirements.md)
* [09 — Kế Hoạch Sẵn Sàng Triển Khai (09-step-7-readiness.md)](./docs/09-step-7-readiness.md)
* [Đặc Tả Cơ Sở Dữ Liệu PostgreSQL 16 & Triggers (DATABASE.md)](./docs/DATABASE.md)
* [11 Quy Tắc Nghiệp Vụ Cốt Lõi (business-rules.md)](./docs/requirements/business-rules.md)
* [Ma Trận Truy Vết Yêu Cầu RTM (rtm.md)](./docs/traceability/rtm.md)
* [Lược Đồ DBML Chuẩn Hóa (schema.dbml)](./docs/architecture/schema.dbml)
