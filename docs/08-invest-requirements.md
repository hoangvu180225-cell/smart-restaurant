# 08 — Đặc Tả Yêu Cầu Theo Tiêu Chuẩn INVEST (INVEST User Stories)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Danh Mục 21 User Stories Chuẩn Hóa & Thẩm Định Tiêu Chuẩn Agile INVEST  

---

## 1. Phương Pháp Luận INVEST Trong SmartRestaurant

Trong phương pháp phát triển phần mềm Agile/Scrum của SmartRestaurant, toàn bộ **21 User Stories** (được ánh xạ tương ứng 1-1 với 21 Ca sử dụng) được kiểm duyệt nghiêm ngặt qua bộ 6 tiêu chí **INVEST** trước khi đưa vào Sprint Backlog:

| Tiêu Chí INVEST | Ý Nghĩa Trong Dự Án SmartRestaurant |
| :--- | :--- |
| **Independent (Độc lập)** | Mỗi User Story đại diện cho một tính năng/giá trị độc lập, hạn chế tối đa phụ thuộc chéo (ví dụ: Chatbot AI tư vấn có thể phát triển và kiểm thử độc lập với phân hệ Pay-at-table tại bàn). |
| **Negotiable (Thương lượng được)** | Giao diện và giải pháp kỹ thuật có thể tinh chỉnh linh hoạt miễn là bảo toàn mục tiêu nghiệp vụ cốt lõi và các quy tắc phân quyền (ví dụ: cấu hình thời gian ân hạn no-show 15-20 phút, tiền cọc 500k). |
| **Valuable (Có giá trị)** | Mang lại giá trị hữu hình cho khách hàng hoặc tối ưu chi phí vận hành cho nhà hàng: cắt giảm 90% rủi ro no-show, giảm 70% thời gian chờ gọi món, chống 100% thất thoát hủy món ngầm. |
| **Estimable (Ước lượng được)** | Mọi Story đều xác định rõ ràng tác nhân (Role), dữ liệu đầu vào/ra, API endpoints, cấu trúc bảng PostgreSQL và rủi ro ngoại lệ, giúp đội ngũ kỹ thuật ước tính chính xác khối lượng công việc. |
| **Small (Đủ nhỏ)** | Mỗi Story bao hàm một năng lực chức năng độc lập, có thể chia nhỏ thành các tác vụ phát triển API, logic dịch vụ, CSDL, giao diện UI và kịch bản test trong chu kỳ 1–3 ngày làm việc. |
| **Testable (Kiểm thử được)** | Mọi Story đều đi kèm tiêu chí nghiệm thu rõ ràng (BDD Given-When-Then trong tài liệu `06-acceptance-criteria.md`), có thể tự động hóa kiểm thử từ backend đến UI. |

---

## 2. Bảng Danh Mục 21 User Stories (Ánh Xạ 1-1 với 21 Use Cases)

| Mã US | Giai Đoạn | Tác Nhân (Role) | Câu Chuyện Người Dùng (User Story Format) | Ánh Xạ UC | Miền Chức Năng |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **US01** | GĐ2 | Khách hàng | Là thực khách, tôi muốn trò chuyện với Chatbot AI để nhận gợi ý món ăn, không gian và khung giờ vắng phù hợp. | **UC01** | Đặt bàn & AI |
| **US02** | GĐ1 (xếp bàn thủ công) | Khách hàng | Là khách hàng, tôi muốn đăng ký đặt bàn và chọn vị trí ưu tiên mềm để AI sắp xếp theo sở thích của tôi. | **UC02** | Đặt bàn & AI |
| **US03** | GĐ2 | Khách đoàn/VIP | Là khách đi đoàn đông ($\ge 6$) hoặc phòng VIP, tôi muốn thanh toán cọc VietQR tự động để giữ chỗ chắc chắn. | **UC03** | Đặt bàn & AI |
| **US04** | GĐ2 | Hệ thống AI | Là hệ thống AI, tôi muốn tự động phân bổ bàn trước 60 phút và gửi SMS Host OTP để tối đa hóa công suất sàn. | **UC04** | Bộ não AI |
| **US05** | GĐ1 | Thực khách | Là khách tại bàn (hoặc người đến trước), tôi muốn quét QR để xem ngay Menu và Order List mà không bị chặn bởi mật khẩu. | **UC05** | Gọi món tự phục vụ |
| **US06** | GĐ1 | Khách vãng lai | Là khách vãng lai, tôi muốn quét QR bàn trống để hệ thống kiểm tra lịch và kích hoạt phiên ăn tức thì. | **UC06** | Gọi món tự phục vụ |
| **US07** | GĐ1 (Redis: GĐ2) | Khách cùng bàn | Là thành viên cùng bàn, tôi muốn tham gia Giỏ hàng nhóm thời gian thực để cùng bạn bè chọn món trên điện thoại riêng. | **UC07** | Gọi món tự phục vụ |
| **US08** | GĐ1 | Chủ bàn (Host) | Là chủ bàn, tôi muốn nhập mã Host OTP để chốt đơn gửi bếp, tránh người ngoài quét trộm QR phá hoại làm phát sinh bill. | **UC08** | Gọi món tự phục vụ |
| **US09** | GĐ1 | Đầu bếp | Là đầu bếp, tôi muốn nhận order theo trạm trên màn hình KDS và chạm 1-chạm để chuyển trạng thái COOKING và READY. | **UC09** | Màn hình Bếp (KDS) |
| **US10** | GĐ1 | Khách hàng | Là khách hàng, tôi muốn tự do bấm hủy món đang ở trạng thái PENDING để đổi món khác mà không cần gọi bồi bàn. | **UC10** | Gọi món tự phục vụ |
| **US11** | GĐ1 | Khách hàng | Là khách hàng, tôi muốn gọi nhân viên hỗ trợ khi muốn hủy món đang COOKING để kiểm tra với bếp trước khi hủy. | **UC11** | Hỗ trợ & Ngoại lệ |
| **US12** | GĐ1 | Khách hàng | Là khách hàng, tôi muốn bấm chuông gọi phục vụ thông minh để yêu cầu đá, khăn lạnh, gia vị trực tiếp từ điện thoại. | **UC12** | Hỗ trợ & Ngoại lệ |
| **US13** | GĐ1 (cọc = 0) | Khách hàng | Là khách hàng, tôi muốn tự thanh toán tại bàn (Pay-at-table) được khấu trừ 100% tiền cọc và quét VietQR động. | **UC13** | Hóa đơn & Thu ngân |
| **US14** | GĐ1 | Nhân viên sàn | Là nhân viên phục vụ, tôi muốn nhận danh sách bàn DIRTY và bấm nút xác nhận dọn xong để đưa bàn về AVAILABLE. | **UC14** | Sơ đồ sàn 2D |
| **US15** | GĐ2 | Hệ thống Cron | Là hệ thống tự động, tôi muốn tự động phạt 100% cọc và nhả bàn khi khách trễ hẹn quá 20 phút (No-Show). | **UC15** | Bộ não AI / Cron |
| **US16** | GĐ1 | Quản lý / Phục vụ | Là nhân viên, tôi muốn quan sát sơ đồ mặt bằng 2D thời gian thực với 4 màu trạng thái để nắm bắt nhịp độ phục vụ. | **UC16** | Sơ đồ sàn 2D |
| **US17** | GĐ1 | Đầu bếp / Quản lý | Là đầu bếp/quản lý, tôi muốn chạm 1 nút để báo hết món tức thì trên toàn bộ Web App của khách khi thiếu nguyên liệu. | **UC17** | Quản lý Menu |
| **US18** | GĐ2 | Quản lý nhà hàng | Là quản lý, tôi muốn xem Dashboard KPI doanh thu và đo lường tỷ lệ tự phục vụ (Self-service rate) của khách hàng. | **UC18** | Báo cáo & Điều hành |
| **US19** | GĐ1 | Hệ thống CSDL | Là hệ thống, tôi muốn PostgreSQL Trigger tự động ghi nhật ký bất biến khi phát sinh hành vi nhạy cảm (hủy món, hoàn tiền). | **UC19** | Kiểm toán Tự động |
| **US20** | GĐ2 | Quản lý / Auditor | Là quản lý, tôi muốn tra cứu nhật ký kiểm toán bất biến để rà soát các hành vi hủy món và ngăn chặn gian lận nội bộ. | **UC20** | Giám sát An toàn |
| **US21** | GĐ1 (cấu hình tham số: GĐ2) | Quản trị viên | Là Admin, tôi muốn quản trị tài khoản người dùng, phân quyền RBAC và cấu hình các tham số ngưỡng cọc / thuật toán AI. | **UC21** | Quản trị Hệ thống |

---

## 3. Ma Trận Đánh Giá Tiêu Chuẩn INVEST Cho 21 User Stories

| Mã US | Independent | Negotiable | Valuable | Estimable | Small | Testable | Trạng Thái Đạt Chuẩn |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **US01** | ✅ Độc lập giao diện chat | ✅ Gợi ý món/bàn linh hoạt | ✅ Tăng tỷ lệ chuyển đổi | ✅ 2 story points | ✅ 1-2 ngày | ✅ AC-01 BDD | **Ready for Dev** |
| **US02** | ✅ Phụ thuộc US01 tùy chọn | ✅ Trọng số ưu tiên mềm | ✅ Khách hài lòng vị trí | ✅ 3 story points | ✅ 2 ngày | ✅ AC-01 BDD | **Ready for Dev** |
| **US03** | ✅ Độc lập cổng VietQR | ✅ Ngưỡng cọc tùy chỉnh | ✅ Giảm triệt để No-Show | ✅ 3 story points | ✅ 2-3 ngày | ✅ AC-02 BDD | **Ready for Dev** |
| **US04** | ✅ Độc lập worker nền | ✅ Thuật toán chấm điểm | ✅ Tối đa 100% công suất | ✅ 5 story points | ✅ 3 ngày | ✅ AC-02 BDD | **Ready for Dev** |
| **US05** | ✅ Độc lập xem menu mở | ✅ Layout thẻ món/danh sách | ✅ Không rào cản truy cập | ✅ 2 story points | ✅ 1 ngày | ✅ AC-03 BDD | **Ready for Dev** |
| **US06** | ✅ Độc lập luồng vãng lai | ✅ Ngưỡng trống 90 phút | ✅ Khách vào ăn ngay | ✅ 2 story points | ✅ 1-2 ngày | ✅ AC-04 BDD | **Ready for Dev** |
| **US07** | ✅ Độc lập WebSocket cart | ✅ Cơ chế conflict handling | ✅ Gọi món nhóm tiện lợi | ✅ 3 story points | ✅ 2 ngày | ✅ AC-09 BDD | **Ready for Dev** |
| **US08** | ✅ Độc lập bảo mật OTP | ✅ Số lần nhập sai cho phép | ✅ Chống phá hoại giỏ hàng | ✅ 2 story points | ✅ 1 ngày | ✅ AC-03 BDD | **Ready for Dev** |
| **US09** | ✅ Độc lập trạm KDS | ✅ Giao diện 1 chạm/quẹt | ✅ Rõ ràng nhịp độ bếp | ✅ 3 story points | ✅ 2 ngày | ✅ AC-05 BDD | **Ready for Dev** |
| **US10** | ✅ Độc lập món PENDING | ✅ Thời gian cho phép hủy | ✅ Khách tự chủ thay đổi | ✅ 2 story points | ✅ 1 ngày | ✅ AC-05 BDD | **Ready for Dev** |
| **US11** | ✅ Độc lập phân hệ Staff | ✅ Lý do hủy bắt buộc | ✅ Chống bếp nấu lãng phí | ✅ 2 story points | ✅ 1-2 ngày | ✅ AC-05 BDD | **Ready for Dev** |
| **US12** | ✅ Độc lập gọi phục vụ | ✅ Danh mục loại chuông | ✅ Phản hồi yêu cầu tức thì | ✅ 2 story points | ✅ 1 ngày | ✅ AC-06 BDD | **Ready for Dev** |
| **US13** | ✅ Độc lập Pay-at-table | ✅ Phương thức thanh toán | ✅ Khách không đợi thu ngân | ✅ 3 story points | ✅ 2 ngày | ✅ AC-07 BDD | **Ready for Dev** |
| **US14** | ✅ Độc lập trạng thái DIRTY | ✅ Quy trình dọn dẹp | ✅ Bàn sẵn sàng đón khách | ✅ 2 story points | ✅ 1 ngày | ✅ AC-10 BDD | **Ready for Dev** |
| **US15** | ✅ Độc lập cron xử lý | ✅ Ngưỡng trễ 15-20 phút | ✅ Giải phóng bàn trống ngay | ✅ 2 story points | ✅ 1 ngày | ✅ AC-08 BDD | **Ready for Dev** |
| **US16** | ✅ Độc lập sơ đồ 2D | ✅ Màu sắc trạng thái bàn | ✅ Quản lý trực quan toàn sàn | ✅ 3 story points | ✅ 2 ngày | ✅ AC-10 BDD | **Ready for Dev** |
| **US17** | ✅ Độc lập quản lý menu | ✅ Phân loại món hết hàng | ✅ Đồng bộ khách & bếp tức thì | ✅ 1 story points | ✅ 1 ngày | ✅ AC-11 BDD | **Ready for Dev** |
| **US18** | ✅ Độc lập phân hệ báo cáo | ✅ Bộ chỉ số hiển thị | ✅ Ra quyết định kinh doanh | ✅ 3 story points | ✅ 2-3 ngày | ✅ AC-12 BDD | **Ready for Dev** |
| **US19** | ✅ Độc lập Trigger DB | ✅ Cấu trúc JSONB snapshot | ✅ Bất biến, chống can thiệp | ✅ 2 story points | ✅ 1-2 ngày | ✅ AC-13 BDD | **Ready for Dev** |
| **US20** | ✅ Độc lập màn hình Audit | ✅ Bộ lọc theo thời gian/user| ✅ Phát hiện gian lận nội bộ | ✅ 3 story points | ✅ 2 ngày | ✅ AC-13 BDD | **Ready for Dev** |
| **US21** | ✅ Độc lập quản trị Admin | ✅ Phân vai trò RBAC | ✅ Bảo mật toàn hệ thống | ✅ 3 story points | ✅ 2 ngày | ✅ AC-14 BDD | **Ready for Dev** |

---

## 4. Phân Bổ User Stories Theo 2 Giai Đoạn Triển Khai

Tổng khối lượng backlog là **53 story points**, chia theo nguyên tắc Giai đoạn 1 chạy trọn một vòng phục vụ khách (chi tiết lộ trình tại [09-step-7-readiness.md](./09-step-7-readiness.md)):

| Giai đoạn | User Stories | Story Points | Tỷ trọng |
| :--- | :--- | :---: | :---: |
| **Giai đoạn 1 — MVP** | US02, US05, US06, US07, US08, US09, US10, US11, US12, US13, US14, US16, US17, US19, US21 | 35 | ≈ 66% |
| **Giai đoạn 2 — Mở rộng** | US01, US03, US04, US15, US18, US20 | 18 | ≈ 34% |

Một số story của Giai đoạn 1 được triển khai ở dạng rút gọn: **US02** do Quản lý xếp bàn thủ công (AI xếp bàn thuộc US04), **US07** dùng Socket.io room trong bộ nhớ (Redis bổ sung ở GĐ2), **US13** tính hóa đơn với tiền cọc = 0 (cọc thuộc US03), **US21** chưa có màn cấu hình tham số.
