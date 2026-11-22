# 06 — Tiêu Chí Nghiệm Thu (Acceptance Criteria)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Bảng Tiêu Chí Nghiệm Thu Theo Chuẩn Given-When-Then (Gherkin BDD)  

---

## 1. AC-01: AI Chatbot Tư Vấn & Đặt Bàn Ưu Tiên Mềm

* **Kịch bản 1: Chatbot tư vấn món ăn và gợi ý khung giờ vắng**
  * **Given:** Khách hàng truy cập trang chủ và mở cửa sổ AI Chatbot.
  * **When:** Khách nhắn: *"Tôi muốn tổ chức sinh nhật cho 6 người vào tối Thứ 7, thích không gian ngoài trời và đồ nướng"*.
  * **Then:** AI phân tích dữ liệu, phản hồi gợi ý: Khu Sân Vườn Terrace, Set Menu BBQ Premium 6 người, và gợi ý khung giờ 18:30 (ít ồn ào hơn 19:30), đồng thời đính kèm nút "Đặt Bàn Theo Gợi Ý Này".

* **Kịch bản 2: Đăng ký vị trí ưu tiên mềm (Soft Preference)**
  * **Given:** Khách hàng điền thông tin đặt bàn cho nhóm 4 người tại Sảnh Chính, chọn vị trí ưu tiên *"Bàn gần cửa kính"*.
  * **When:** Nhấn nút "Xác Nhận Đặt Bàn".
  * **Then:** Hệ thống ghi nhận `preferred_area_id`, xuất vé điện tử `BK-xxxx` kèm mã **Host OTP 4 số**, phiếu ở trạng thái `PENDING_ALLOCATION` (nhóm 4 người được miễn cọc), kèm thông báo: *"Nhà hàng đã ghi nhận nguyện vọng bàn gần cửa kính. Vị trí chính thức sẽ được AI tối ưu và gửi qua SMS trước giờ hẹn 60 phút"*.

---

## 2. AC-02: Cọc Tự Động VietQR & AI Phân Bổ Bàn Tối Ưu

* **Kịch bản 1: Cọc tự động đoàn đông ($\ge 6$ người)**
  * **Given:** Khách hàng đặt bàn cho 8 người.
  * **When:** Nhấn xác nhận đặt bàn.
  * **Then:** Hệ thống tự động tính mức cọc bắt buộc $500.000\text{ ₫}$, hiển thị mã VietQR động với nội dung chuyển khoản chứa mã `BK-xxxx`. Đơn ở trạng thái `PENDING` (`deposit_status = PENDING`) tối đa 30 phút. Khi Webhook ngân hàng xác nhận cọc, đơn chuyển `PENDING_ALLOCATION` và `deposit_status = PAID`; quá 30 phút không cọc, đơn tự động chuyển `CANCELLED`.

* **Kịch bản 2: Thuật toán AI phân bổ bàn tự động**
  * **Given:** Có đơn đặt bàn lúc 19:00 tại Sảnh Chính đang ở trạng thái `PENDING_ALLOCATION`.
  * **When:** Đến mốc 18:00 (trước giờ hẹn 60 phút), tiến trình AI Allocation Engine chạy.
  * **Then:** AI tìm kiếm các bàn phù hợp, gán bàn `T1-04`, chuyển đơn sang `CONFIRMED`, bàn trên sơ đồ 2D chuyển sang màu vàng 🟡 `RESERVED`, và tự động gửi SMS thông báo mã bàn chính thức kèm nhắc lại **Host OTP** đã cấp trên vé điện tử (ví dụ: `7294`).

---

## 3. AC-03: Quét QR Xem Menu Mở & Bảo Mật Chốt Đơn Bằng Host OTP

* **Kịch bản 1: Bất kỳ ai quét QR đều xem ngay Menu và Order List mở**
  * **Given:** Bàn `T1-04` đang ở trạng thái 🟡 `RESERVED` hoặc 🔴 `OCCUPIED`.
  * **When:** Bất kỳ ai tại bàn (chủ bàn, bạn bè đến sớm/đến muộn) dùng camera quét mã QR dán trên bàn ăn.
  * **Then:** Hệ thống mở ngay giao diện Thực đơn đầy đủ và Danh sách món đang gọi của bàn (Order List) theo thời gian thực mà **KHÔNG CẦN BẤT KỲ MẬT KHẨU HAY OTP NÀO**.

* **Kịch bản 2: Bảo mật chốt đơn gửi bếp bằng Host OTP (Submit Order Gating)**
  * **Given:** Các thành viên tại bàn đã cùng nhau thêm các món nháp vào Giỏ hàng nhóm chung.
  * **When:** Người dùng bấm nút "Chốt Đơn & Gửi Bếp".
  * **Then:** Hệ thống yêu cầu nhập mã **Host OTP (4 số bí mật)**. Duy nhất khi nhập đúng Host OTP, các món mới được ghi nhận vào `order_items` và bắn thẳng xuống màn hình KDS trạm bếp. Nếu nhập sai OTP quá 3 lần, hệ thống tạm khóa tính năng gửi bếp trên thiết bị đó trong 15 phút, nhưng người dùng vẫn được tiếp tục xem Menu và Order List.

---

* **Kịch bản 3: Chủ bàn nhập mã mở hóa đơn chung, cả bàn cùng gọi món**
  * **Given:** Bàn `T1-04` đang 🟡 `RESERVED` cho phiếu `BK-8921` (đã cọc `500.000 ₫`).
  * **When:** Chủ bàn quét QR và nhập đúng Host OTP `7294`.
  * **Then:** Hệ thống mở phiên và **hóa đơn chung** `INV-xxxx` ở trạng thái `OPEN` (tiền món `0 ₫`, khấu trừ cọc `- 500.000 ₫`), bàn chuyển 🔴 `OCCUPIED`. Mọi thiết bị quét QR bàn này đều thấy hóa đơn và bắt đầu thêm món vào giỏ hàng nhóm.

* **Kịch bản 4: Gọi thêm món cộng dồn vào cùng một hóa đơn**
  * **Given:** Hóa đơn chung của bàn `T1-04` đang `OPEN`, đợt 1 đã gửi bếp `1.200.000 ₫`.
  * **When:** 30 phút sau, cả bàn chọn thêm món `450.000 ₫` và chủ bàn nhập Host OTP gửi bếp đợt 2.
  * **Then:** Không phát sinh hóa đơn mới; hóa đơn `INV-xxxx` cập nhật tiền món thành `1.650.000 ₫` (kèm VAT và tổng mới) trên mọi thiết bị trong bàn, Order List hiển thị cả 2 đợt.

---

## 4. AC-04: Khách Vãng Lai Check-in Tự Động (Walk-in Instant Session)

* **Kịch bản 1: Khách vãng lai ngồi vào bàn trống không vướng lịch hẹn**
  * **Given:** Bàn `T2-02` đang ở trạng thái 🟢 `AVAILABLE` và không có bất kỳ lịch hẹn nào trong vòng 90 phút tới.
  * **When:** Khách vãng lai quét mã QR trên bàn và nhập số điện thoại cá nhân.
  * **Then:** Hệ thống tự động kích hoạt phiên `table_sessions` mới (`is_walkin = true`) cùng hóa đơn chung `OPEN`, sinh mã Host OTP hiển thị ngay trên màn hình, bàn chuyển sang 🔴 `OCCUPIED` và đưa khách vào menu gọi món ngay lập tức.

* **Kịch bản 2: Khách vãng lai quét bàn trống nhưng sắp có lịch hẹn**
  * **Given:** Bàn `T2-03` đang trống nhưng đã có lịch hẹn của đoàn khác đến sau 35 phút nữa.
  * **When:** Khách vãng lai quét mã QR bàn `T2-03`.
  * **Then:** Hệ thống từ chối mở phiên, hiển thị thông báo: *"Bàn này đã có khách đặt trước lúc 19:30. Vui lòng chuyển sang bàn T2-05 hoặc liên hệ nhân viên để được hướng dẫn"*.

---

## 5. AC-05: Quản Lý Vòng Đời Món Ăn & Quy Tắc Hủy Món Phân Tầng

* **Kịch bản 1: Khách hàng tự hủy món đang ở trạng thái PENDING**
  * **Given:** Khách vừa gửi order đĩa "Súp Bào Ngư", món đang ở trạng thái 🟡 `PENDING` trên màn hình Web App của khách (bếp chưa bấm nhận).
  * **When:** Khách bấm nút "Hủy món" và chọn lý do "Muốn đổi món khác".
  * **Then:** Hệ thống cập nhật `item_status = 'CANCELLED'`, trừ món khỏi hóa đơn chung đang `OPEN` ngay lập tức, Trigger CSDL tự động ghi log với `actor_type: 'GUEST'`, và thẻ món trên màn hình KDS trạm bếp tự động biến mất.

* **Kịch bản 2: Khách cố gắng tự hủy món khi bếp đã nhận nấu (COOKING)**
  * **Given:** Đầu bếp tại trạm KDS đã chạm vào đĩa "Thăn Bò Wagyu A5", món chuyển sang trạng thái 🔵 `COOKING`.
  * **When:** Khách hàng nhìn vào Web App.
  * **Then:** Nút "Hủy món" bị vô hiệu hóa hoàn toàn (disabled), thay bằng nút "Gọi nhân viên hỗ trợ". Nếu client cố tình bypass gửi API hủy trực tiếp, Trigger CSDL PostgreSQL chặn lại với mã lỗi `45001: Món ăn đang chế biến, chỉ nhân viên mới có quyền can thiệp`.

* **Kịch bản 3: Nhân viên can thiệp hủy món COOKING theo yêu cầu của khách**
  * **Given:** Khách hàng bấm chuông nhờ hủy món đang `COOKING`.
  * **When:** Nhân viên đến xác minh với bếp rằng chảo thịt chưa bắt đầu nướng $\rightarrow$ Nhân viên mở Staff App, nhập mã PIN nhân viên và nhập lý do *"Khách đổi ý, bếp chưa bắt đầu chế biến"* $\rightarrow$ Bấm xác nhận hủy.
  * **Then:** Hệ thống cho phép cập nhật `item_status = 'CANCELLED'`, ghi log kiểm toán với `actor_type: 'STAFF'` kèm ID của nhân viên phục vụ.

---

## 6. AC-06: Chuông Gọi Phục Vụ Thông Minh (Smart Service Call)

* **Kịch bản 1: Khách bấm chuông xin thêm đá và khăn lạnh**
  * **Given:** Khách hàng đang trong phiên ăn tại bàn `VIP-02`.
  * **When:** Khách bấm nút "Gọi Phục Vụ" $\rightarrow$ Chọn mục "🧊 Thêm đá / Khăn lạnh".
  * **Then:** Hệ thống tạo bản ghi trong `service_calls`, điện thoại của nhân viên phụ trách khu vực VIP rung chuông và hiện pop-up: *"Bàn VIP-02 yêu cầu: Thêm đá / Khăn lạnh"*.

---

## 7. AC-07: Tự Thanh Toán Tại Bàn (Pay-at-Table & E-Invoice)

* **Kịch bản 1: Khách hàng tự thanh toán tại bàn thành công**
  * **Given:** Khách tại bàn `VIP-01` dùng bữa xong, tổng tiền món ăn là $2.000.000\text{ ₫}$, phụ thu VIP $10\%$ là $200.000\text{ ₫}$, tiền cọc đã đóng trước là $500.000\text{ ₫}$, thuế VAT 8% tính trên tiền món + phụ thu là $176.000\text{ ₫}$.
  * **When:** Chủ bàn bấm "Thanh Toán Tại Bàn" và nhập Host OTP.
  * **Then:** Bảng kê điện tử hiển thị: Tiền món `2.000.000 ₫`, Phụ thu VIP `200.000 ₫`, VAT 8% `176.000 ₫`, Khấu trừ cọc `- 500.000 ₫`, **Còn phải trả `1.876.000 ₫`**; hóa đơn chung chuyển `AWAITING_PAYMENT` (khóa gọi thêm) và sinh mã VietQR động khóa đúng `1.876.000 ₫`. Khách quét app ngân hàng chuyển khoản $\rightarrow$ Webhook nhận tiền thành công $\rightarrow$ Hóa đơn `PAID`, phiếu đặt bàn `COMPLETED`, e-receipt gửi vào email khách, bàn lập tức chuyển sang màu xám ⚫ `DIRTY` trên sơ đồ 2D.

---

## 8. AC-08: Tự Động Phạt Cọc & Nhả Bàn Khi Quá Giờ Hẹn (No-Show)

* **Kịch bản 1: Khách vắng mặt quá 20 phút**
  * **Given:** Khách có lịch đặt bàn lúc 19:00 (đã cọc 500.000 ₫), bàn đang ở trạng thái 🟡 `RESERVED`.
  * **When:** Đến 19:15 chủ bàn chưa check-in (chưa nhập Host OTP tại bàn) $\rightarrow$ Hệ thống gửi tin nhắn cảnh báo: *"Quý khách có 5 phút để check-in trước khi bàn bị hủy"*. Đến 19:20 vẫn không có check-in.
  * **Then:** Tiến trình tự động chuyển trạng thái đơn sang `NO_SHOW`, chuyển tiền cọc sang `FORFEITED` (giữ lại 100%), tự động giải phóng bàn về 🟢 `AVAILABLE` để đón khách vãng lai, và ghi log kiểm toán hành vi tự động của hệ thống.

---

## 9. AC-09: Giỏ Hàng Nhóm Thời Gian Thực (Collaborative Group Cart)

* **Kịch bản 1: Thành viên cùng bàn thấy giỏ hàng của nhau tức thì**
  * **Given:** Bàn `T1-04` có phiên `ACTIVE`, 3 khách đã quét QR trên 3 điện thoại khác nhau.
  * **When:** Khách A thêm 2 phần "Gỏi Cuốn Tôm" kèm ghi chú *"Không hành"*.
  * **Then:** Trong tối đa 1 giây, giỏ hàng trên điện thoại khách B và C hiển thị món mới cùng ghi chú (sự kiện `cart_updated`). Chưa có bản ghi nào trong `order_items` cho đến khi Host chốt đơn.

* **Kịch bản 2: Hai người sửa cùng một món gần như đồng thời**
  * **Given:** Giỏ hàng có 2 phần "Gỏi Cuốn Tôm".
  * **When:** Khách A sửa thành 3, khách B sửa thành 1 gần như cùng lúc.
  * **Then:** Hệ thống áp dụng cập nhật đến sau cùng (last-write-wins) và phát `cart_updated` để mọi thiết bị hiển thị cùng một số lượng.

* **Kịch bản 3: Món trong giỏ vừa hết hàng**
  * **Given:** Giỏ hàng có "Thăn Bò Wagyu A5".
  * **When:** Đầu bếp báo hết món này.
  * **Then:** Món trong giỏ bị đánh dấu "Hết hàng"; nút "Chốt Đơn & Gửi Bếp" yêu cầu bỏ món trước khi gửi.

---

## 10. AC-10: Sơ Đồ Mặt Bằng 2D & Xoay Vòng Bàn DIRTY

* **Kịch bản 1: Sơ đồ cập nhật màu theo thời gian thực**
  * **Given:** Quản lý đang mở sơ đồ mặt bằng 2D.
  * **When:** Bàn `T1-04` thanh toán thành công.
  * **Then:** Trong tối đa 2 giây, bàn đổi từ 🔴 `OCCUPIED` sang ⚫ `DIRTY` mà không cần tải lại trang; các bàn `OCCUPIED` khác hiển thị số tiền tạm tính.

* **Kịch bản 2: Nhân viên xác nhận dọn xong**
  * **Given:** Bàn `T1-04` ở trạng thái ⚫ `DIRTY` và xuất hiện trong danh sách cần dọn của Staff App.
  * **When:** Nhân viên bấm "Đã dọn xong".
  * **Then:** Bàn chuyển 🟢 `AVAILABLE`, biến khỏi danh sách cần dọn và đổi màu xanh trên sơ đồ.

* **Kịch bản 3: Chặn mở phiên khi bàn chưa dọn**
  * **Given:** Bàn `T1-04` ở trạng thái ⚫ `DIRTY`.
  * **When:** Khách vãng lai quét QR và nhập số điện thoại để mở phiên.
  * **Then:** Hệ thống từ chối với thông báo *"Bàn đang được dọn, vui lòng chờ trong giây lát hoặc liên hệ nhân viên"* (BR-09).

---

## 11. AC-11: Quản Lý Thực Đơn & Báo Hết Món Tức Thì

* **Kịch bản 1: Đầu bếp báo hết món**
  * **Given:** Món "Thăn Bò Wagyu A5" đang `is_available = true`.
  * **When:** Đầu bếp chạm "Hết món" trên màn hình KDS.
  * **Then:** Trong tối đa 2 giây, mọi thiết bị khách hiển thị món là "Hết hàng" và không thể thêm vào giỏ. Request `POST /orders/submit` chứa món này bị từ chối với HTTP 409.

* **Kịch bản 2: Đổi giá không ảnh hưởng món đã chốt**
  * **Given:** Một bàn đã chốt "Thăn Bò Wagyu A5" giá `850.000 ₫`.
  * **When:** Quản lý đổi giá món lên `900.000 ₫`.
  * **Then:** Món đã chốt vẫn giữ `unit_price = 850.000 ₫`; chỉ các lần chốt đơn sau mới dùng giá mới.

---

## 12. AC-12: Executive Dashboard & Tỷ Lệ Tự Phục Vụ

* **Kịch bản 1: Hiển thị KPI ca trực**
  * **Given:** Trong ngày có 40 đợt gọi món, 34 đợt do khách tự chốt qua QR bằng Host OTP.
  * **When:** Quản lý mở Dashboard với kỳ "Hôm nay".
  * **Then:** Tỷ lệ tự phục vụ hiển thị `85%`, kèm doanh thu từ các hóa đơn `PAID`, thời gian ra món trung bình (`PENDING` → `READY`) và số ca No-Show.

* **Kịch bản 2: Vai trò không đủ quyền**
  * **Given:** Người dùng đăng nhập với vai trò `CHEF`.
  * **When:** Gọi `GET /dashboard/kpi`.
  * **Then:** Hệ thống trả về HTTP 403.

---

## 13. AC-13: Nhật Ký Kiểm Toán Bất Biến

* **Kịch bản 1: Ghi vết tự động khi hủy món**
  * **Given:** Nhân viên hủy món đang `COOKING` với lý do hợp lệ.
  * **When:** Lệnh cập nhật `order_items` được commit.
  * **Then:** Có đúng 1 bản ghi `CANCEL_ITEM_COOKING` trong `audit_logs` với `actor_type = STAFF`, `actor_id` là ID nhân viên, snapshot `old_values`/`new_values` dạng JSONB và `reason`.

* **Kịch bản 2: Không ai sửa hoặc xóa được log**
  * **Given:** Bất kỳ tài khoản CSDL nào, kể cả tài khoản của ứng dụng.
  * **When:** Thực thi `UPDATE`, `DELETE` hoặc `TRUNCATE` trên `audit_logs`.
  * **Then:** CSDL từ chối với mã lỗi `45003`.

* **Kịch bản 3: Tra cứu đối soát**
  * **Given:** Quản lý mở màn hình Audit Log.
  * **When:** Lọc `action = CANCEL_ITEM_COOKING` trong 7 ngày gần nhất.
  * **Then:** Danh sách hiển thị đầy đủ các bản ghi; mỗi dòng xem được dữ liệu trước/sau và lý do.

---

## 14. AC-14: Quản Trị Tài Khoản, Phân Quyền RBAC & Cấu Hình Tham Số

* **Kịch bản 1: Phân quyền theo vai trò**
  * **Given:** Admin tạo tài khoản mới với vai trò `CHEF`.
  * **When:** Đầu bếp đăng nhập và truy cập `GET /audit/logs`.
  * **Then:** Đầu bếp chỉ dùng được KDS và báo hết món; request tới Audit Log trả về HTTP 403.

* **Kịch bản 2: Đổi ngưỡng cọc**
  * **Given:** Tham số `DEPOSIT_AMOUNT = 500000`.
  * **When:** Admin đổi giá trị thành `300000`.
  * **Then:** Phiếu đặt bàn tạo sau thời điểm này yêu cầu cọc `300.000 ₫`, phiếu cũ giữ nguyên số tiền, và `audit_logs` có bản ghi `CONFIG_CHANGE`.
