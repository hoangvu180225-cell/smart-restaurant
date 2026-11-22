# 05 — Mô Hình Dữ Liệu & Máy Trạng Thái Nghiệp Vụ (Data Model & State Machines)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Lược Đồ Dữ Liệu Thực Thể & Các Máy Trạng Thái Tự Động Hóa  

---

## 1. Phân Cấp Sơ Đồ Không Gian & Thực Thể Phiên Bàn

```text
Chi Nhánh (branches) ──► Khu Vực (areas) ──► Bàn Ăn (tables) ──► Phiên Bàn Ăn (table_sessions)
```

* **`branches`:** Quản lý thông tin chi nhánh nhà hàng.
* **`areas`:** Khu vực không gian phục vụ (`Sảnh Chính T1`, `Sân Vườn Terrace T2`, `Phòng Tiệc VIP Royal` với tỷ lệ phụ thu `surcharge_percent = 10%`).
* **`tables`:** Từng bàn ăn với tọa độ kiến trúc `coord_x, coord_y`, sức chứa `capacity`, trạng thái hiện tại `status` và `qr_code_token`.
* **`table_sessions` (MỚI):** Đại diện cho một phiên khách ngồi ăn tại bàn. Lưu giữ mã **`host_otp` (4 số)**, liên kết với `reservation_id` (hoặc đánh dấu khách vãng lai `is_walkin = true`). Mọi thiết bị cùng bàn muốn thêm món vào giỏ hàng chung đều phải liên kết với `session_id` này.

---

## 2. Máy Trạng Thái Của Bàn Ăn (Table State Machine)

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE: Khởi tạo / Sau khi dọn sạch bàn

    AVAILABLE --> RESERVED: AI chốt gán bàn cho đơn đặt trước (60 phút trước giờ hẹn)
    AVAILABLE --> OCCUPIED: Khách vãng lai quét QR check-in tức thì tại bàn trống

    RESERVED --> OCCUPIED: Khách đặt bàn quét QR & nhập đúng Host OTP
    RESERVED --> AVAILABLE: Tiến trình Cron tự động phạt cọc & nhả bàn khi No-Show (> 20 phút)

    OCCUPIED --> DIRTY: Khách tự thanh toán tại bàn (Pay-at-table) thành công
    
    DIRTY --> AVAILABLE: Nhân viên phục vụ bấm "Đã dọn xong bàn" trên Staff App
```

| Trạng Thái | Màu Sắc | Ý Nghĩa Nghiệp Vụ | Thao Tác Kích Hoạt |
| :--- | :---: | :--- | :--- |
| **AVAILABLE** | 🟢 Xanh lá | Bàn đang trống, sạch sẽ, sẵn sàng đón khách. | Nhân viên chạm nút "Đã dọn xong" (`POST /api/v1/tables/:id/clean`). |
| **RESERVED** | 🟡 Vàng cam | Bàn đã được AI phân bổ cho khách đặt trước sắp tới trong 60 phút. | Worker `aiTableAllocator` chạy ở mốc T-60 phút; Quản lý ghi đè qua `PATCH /api/v1/reservations/:id/allocate`. |
| **OCCUPIED** | 🔴 Đỏ | Bàn đang có khách ngồi ăn; ai quét QR cũng xem được Menu/Order List, chốt đơn gửi bếp cần Host OTP. | Chủ bàn đặt trước nhập đúng Host OTP (`POST /api/v1/sessions/check-in`) hoặc khách vãng lai mở phiên (`POST /api/v1/sessions/walk-in`); hóa đơn chung của bàn được mở cùng lúc. |
| **DIRTY** | ⚫ Xám | Khách đã thanh toán xong qua QR; bàn cần được nhân viên vệ sinh. | Webhook ngân hàng báo thanh toán thành công (`POST /api/v1/payments/webhook`). |

---

## 3. Máy Trạng Thái Của Món Ăn (Order Item State Machine)

Vòng đời của từng món ăn trong phiên được kiểm soát nghiêm ngặt để phân định rõ quyền hạn hủy món:

```mermaid
stateDiagram-v2
    [*] --> PENDING: Khách chốt Giỏ Hàng Nhóm & Gửi Bếp

    PENDING --> COOKING: Đầu bếp tại trạm KDS chạm 1 lần xác nhận nấu
    PENDING --> CANCELLED: Khách hàng TỰ BẤM HỦY trên Web App (Trừ bill tức thì)

    COOKING --> READY: Đầu bếp chạm lần 2 xác nhận nấu xong
    COOKING --> CANCELLED: Nhân viên phục vụ xác nhận can thiệp hủy (Kèm lý do bắt buộc)

    READY --> SERVED: Nhân viên bưng đĩa món ra bàn cho khách
    
    SERVED --> [*]: Hoàn tất món ăn
```

* **Quy tắc phân quyền hủy:**
  1. Ở trạng thái `PENDING`: Hệ thống cho phép **Khách hàng tự do hủy 100%**. Trigger CSDL tự động ghi nhận `actor_type: 'GUEST'`.
  2. Ở trạng thái `COOKING`: Nút tự hủy trên Web App bị **khóa cứng**. Khách phải bấm chuông gọi nhân viên sàn. Nhân viên ra bếp kiểm tra, nếu bếp đồng ý dừng nấu thì nhân viên mới được quyền bấm hủy trên Staff App kèm lý do. Trigger CSDL ghi nhận `actor_type: 'STAFF'`.
  3. Ở trạng thái `READY` hoặc `SERVED`: Món ăn **không thể hủy**.

---

## 4. Máy Trạng Thái Của Hóa Đơn Chung (Invoice State Machine)

Mỗi phiên bàn có **đúng 1 hóa đơn chung**. Chủ bàn nhập Host OTP để mở hóa đơn, sau đó cả bàn cùng thêm món vào giỏ hàng nhóm; mỗi lần chủ bàn gửi bếp, các món được cộng dồn vào hóa đơn.

```mermaid
stateDiagram-v2
    [*] --> OPEN: Chủ bàn nhập Host OTP (check-in) hoặc khách vãng lai mở phiên

    OPEN --> OPEN: Gửi bếp đợt mới (cộng dồn) / Hủy món (trừ ra)
    OPEN --> AWAITING_PAYMENT: Chủ bàn bấm "Thanh toán" — khóa gọi thêm, sinh VietQR
    AWAITING_PAYMENT --> OPEN: Chủ bàn bấm "Gọi thêm" — VietQR cũ hết hiệu lực
    AWAITING_PAYMENT --> PAID: Webhook ngân hàng xác nhận (Trigger 4: bàn DIRTY)
    OPEN --> PAID: Nhân viên thu tiền mặt / thẻ khi cổng QR lỗi

    PAID --> REFUNDED: Quản lý hoàn tiền (ghi audit log)
```

| Thời điểm | Thao tác trên hóa đơn chung |
| :--- | :--- |
| Chủ bàn nhập Host OTP | `INSERT invoices` (`OPEN`, `subtotal = 0`, `deposit_deducted` = cọc đã nộp) |
| Chủ bàn gửi bếp (đợt 1, 2, 3...) | Tạo `orders` + `order_items`, gọi `InvoiceService.recalculate()` trong cùng transaction |
| Khách / nhân viên hủy món | `order_items` → `CANCELLED`, `recalculate()` trừ món khỏi hóa đơn |
| Chủ bàn bấm thanh toán | `OPEN` → `AWAITING_PAYMENT`, sinh VietQR khóa đúng `total_amount` |
| Webhook xác nhận | `PAID` → Trigger 4 chuyển bàn `DIRTY`, đóng phiên và các đợt gọi món |

---

## 5. Máy Trạng Thái Của Phiếu Đặt Bàn (Reservation State Machine)

```mermaid
stateDiagram-v2
    [*] --> PENDING: Đặt bàn cần cọc (nhóm >= 6 hoặc VIP) — sinh Host OTP & VietQR
    [*] --> PENDING_ALLOCATION: Đặt bàn miễn cọc — sinh Host OTP

    PENDING --> PENDING_ALLOCATION: Webhook ngân hàng xác nhận cọc VietQR
    PENDING --> CANCELLED: Quá 30 phút không nộp cọc

    PENDING_ALLOCATION --> CONFIRMED: AI gán bàn ở mốc T-60 phút, SMS mã bàn + Host OTP
    PENDING_ALLOCATION --> CANCELLED: Khách tự hủy (hoàn cọc nếu trước 24h)

    CONFIRMED --> CANCELLED: Khách tự hủy (hoàn cọc nếu trước 24h)
    CONFIRMED --> SEATED: Chủ bàn quét QR bàn và nhập đúng Host OTP (check-in)
    CONFIRMED --> NO_SHOW: Quá giờ hẹn 20 phút không check-in (Tự động phạt cọc & nhả bàn)

    SEATED --> COMPLETED: Khách hoàn tất thanh toán tại bàn (Pay-at-table)
```

| Trạng Thái | Ý Nghĩa | Trạng thái cọc (`deposit_status`) |
| :--- | :--- | :--- |
| **PENDING** | Chờ khách nộp cọc VietQR (tối đa 30 phút). | `PENDING` |
| **PENDING_ALLOCATION** | Đã cọc hoặc được miễn cọc; chờ AI xếp bàn. | `PAID` hoặc `NONE` |
| **CONFIRMED** | AI đã gán bàn, bàn chuyển 🟡 `RESERVED`. | `PAID` hoặc `NONE` |
| **SEATED** | Chủ bàn đã check-in; phiên `table_sessions` mở, bàn 🔴 `OCCUPIED`. | `PAID` hoặc `NONE` |
| **COMPLETED** | Hóa đơn `PAID`, cọc đã khấu trừ 100% (Trigger 4 cập nhật). | `PAID` hoặc `NONE` |
| **CANCELLED** | Khách hủy hoặc quá hạn nộp cọc. | `REFUNDED` / `NONE` |
| **NO_SHOW** | Quá 20 phút không check-in; bàn nhả về 🟢 `AVAILABLE`. | `FORFEITED` |
