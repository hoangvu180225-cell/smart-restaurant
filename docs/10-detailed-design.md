# 10 — Thiết Kế Chi Tiết Lớp & Luồng Tuần Tự (Detailed Class and Sequence Design)

> **Dự án:** SmartRestaurant — Hệ Thống Tự Động Hóa Vận Hành Đặt Bàn AI, QR Self-Ordering & POS Di Động  
> **Phiên bản:** 1.0.0 — Full Automation & AI-Driven Architecture  
> **Tài liệu:** Thiết Kế Chi Tiết C4 Level 4 (Code Collaboration), Sơ Đồ Lớp (Class Diagrams) & Sơ Đồ Tuần Tự (Sequence Diagrams)  

---

## 1. C4 Level 4 — Code Collaboration Diagrams

Phân tích chi tiết mức mã nguồn (Code Level) cách các Lớp (Classes), Dịch vụ (Services), Bộ xử lý (Controllers / Handlers) và Kho truy xuất dữ liệu (Repositories) cộng tác để thực thi hai bài toán tài chính chủ chốt:

### 1.1 L4.1 Income Management (Quản Lý Doanh Thu, Cọc VietQR & Hóa Đơn Pay-at-Table)
*Cộng tác tính cọc tự động cho đoàn đông/VIP, tạo mã VietQR động, tổng hợp bảng kê Pre-bill khấu trừ 100% cọc và nhận Webhook ngân hàng để thanh toán hóa đơn.*

```mermaid
classDiagram
    direction TB

    class PaymentController {
        +getPreBill(sessionId: int) ApiResponse~InvoicePreview~
        +requestCheckout(sessionId: int) ApiResponse~Invoice~
    }

    class VietQrWebhookController {
        +handleBankWebhook(payload: VietQrWebhookPayload) ApiResponse~boolean~
    }

    class PayAtTableService {
        +openInvoice(sessionId: int) Invoice
        +recalculate(sessionId: int) Invoice
        +generatePreBill(sessionId: int) InvoicePreview
        +initiateCheckout(sessionId: int) Invoice
        +reopenForMoreOrders(sessionId: int) Invoice
        +processSuccessfulPayment(refCode: string, amount: decimal) boolean
    }

    class DepositService {
        +calculateRequiredDeposit(guestCount: int, isVip: boolean) decimal
        +generateDepositQr(reservationId: int, amount: decimal) string
        +verifyDepositPayment(refCode: string) boolean
        +deductDeposit(sessionId: int, subtotal: decimal) decimal
    }

    class VietQrGateway {
        +buildDynamicQrPayload(accountNo: string, amount: decimal, refCode: string) string
        +verifyWebhookSignature(payload: VietQrWebhookPayload, signature: string) boolean
    }

    class InvoiceRepository {
        +findBySessionId(sessionId: int) Invoice
        +create(invoice: Invoice) Invoice
        +updateStatus(invoiceId: int, status: string, paidAt: DateTime) boolean
    }

    class TableSessionRepository {
        +findById(sessionId: int) TableSession
        +closeSession(sessionId: int) boolean
    }

    class TableStateEngine {
        +markTableDirty(tableId: int) boolean
    }

    PaymentController --> PayAtTableService : delegates checkout
    VietQrWebhookController --> PayAtTableService : notifies payment
    VietQrWebhookController --> VietQrGateway : verifies signature
    PayAtTableService --> DepositService : queries & deducts deposit
    PayAtTableService --> VietQrGateway : generates payment QR
    PayAtTableService --> InvoiceRepository : persists invoice data
    PayAtTableService --> TableSessionRepository : completes session
    PayAtTableService --> TableStateEngine : triggers DIRTY state
```

---

### 1.2 L4.2 Expense Management (Quản Lý Chi Phí Vận Hành, Hủy Món & Kiểm Soát Thất Thoát)
*Cộng tác kiểm soát rủi ro thất thoát nguyên liệu trạm bếp khi có sự cố hủy món, xử lý hoàn trả cọc hợp lệ hoặc tự động phạt cọc khi khách vi phạm No-Show.*

```mermaid
classDiagram
    direction TB

    class OrderItemCancellationController {
        +cancelPendingItem(itemId: int, guestPhone: string) ApiResponse~boolean~
        +requestCookingItemCancellation(itemId: int, staffId: int, reason: string) ApiResponse~boolean~
    }

    class NoShowWorker {
        +scanOverdueReservations() void
        +processNoShowRelease(reservationId: int) void
    }

    class CancellationPolicyService {
        +canGuestCancel(itemStatus: string) boolean
        +validateStaffCancellation(staffRole: string, reason: string) boolean
        +calculateInventoryLoss(menuItemId: int, quantity: int) decimal
    }

    class PenaltyService {
        +forfeitNoShowDeposit(reservationId: int) boolean
        +refundValidCancellation(reservationId: int) boolean
    }

    class SecurityAuditService {
        +logSensitiveAction(action: string, actorType: string, actorId: string, payload: Object) void
    }

    class OrderItemRepository {
        +findById(itemId: int) OrderItem
        +updateStatusToCancelled(itemId: int, reason: string, actor: string) boolean
    }

    class ReservationRepository {
        +findOverduePending(thresholdMinutes: int) List~Reservation~
        +markNoShow(reservationId: int) boolean
    }

    class TableStateEngine {
        +releaseTableToAvailable(tableId: int) boolean
    }

    OrderItemCancellationController --> CancellationPolicyService : validates rules
    OrderItemCancellationController --> OrderItemRepository : updates item status
    OrderItemCancellationController --> SecurityAuditService : records audit trail

    NoShowWorker --> ReservationRepository : fetches overdue bookings
    NoShowWorker --> PenaltyService : triggers deposit forfeit
    NoShowWorker --> TableStateEngine : resets table to AVAILABLE
    PenaltyService --> SecurityAuditService : writes financial audit log
```

---

## 2. Core Class Diagrams (Sơ Đồ Lớp Cốt Lõi)

### 2.1 Authentication & Phân Quyền RBAC
*Mô hình hóa thực thể tài khoản nhân sự, khách hàng, cấp phát JSON Web Token và bộ lọc kiểm soát phân quyền 5 vai trò.*

```mermaid
classDiagram
    class UserRole {
        <<enumeration>>
        ADMIN
        MANAGER
        STAFF_CONCIERGE
        CHEF
        CUSTOMER
    }

    class User {
        +int id
        +int branchId
        +string username
        +string passwordHash
        +string fullName
        +string phone
        +UserRole role
        +boolean isActive
        +DateTime createdAt
        +validatePassword(plainPassword: string) boolean
    }

    class JwtPayload {
        +int sub
        +string username
        +UserRole role
        +int branchId
        +int exp
    }

    class AuthService {
        +login(credentials: LoginDto) TokenResponse
        +validateStaffPin(staffId: int, pin: string) boolean
        +generateJwtToken(user: User) string
        +verifyToken(token: string) JwtPayload
    }

    class RbacGuard {
        +authorize(requiredRoles: List~UserRole~) ExpressMiddleware
        +hasPermission(userRole: UserRole, requiredRoles: List~UserRole~) boolean
    }

    class AuthController {
        +login(dto: LoginDto) ApiResponse~TokenResponse~
        +getMe(token: string) ApiResponse~UserDto~
        +logout(token: string) ApiResponse~boolean~
    }

    User --> UserRole : has role
    AuthService --> User : authenticates
    AuthService --> JwtPayload : generates
    RbacGuard --> JwtPayload : inspects role
    AuthController --> AuthService : invokes
```

---

### 2.2 Đặt Bàn & Bộ Não AI Phân Bổ (Reservation & AI Allocation)
*Mô hình hóa đơn đặt bàn, khu vực không gian với vị trí ưu tiên mềm và thuật toán AI tối ưu xếp chỗ trước 60 phút.*

```mermaid
classDiagram
    class ReservationStatus {
        <<enumeration>>
        PENDING
        PENDING_ALLOCATION
        CONFIRMED
        SEATED
        COMPLETED
        CANCELLED
        NO_SHOW
    }

    class DepositStatus {
        <<enumeration>>
        NONE
        PENDING
        PAID
        REFUNDED
        FORFEITED
    }

    class TableStatus {
        <<enumeration>>
        AVAILABLE
        RESERVED
        OCCUPIED
        DIRTY
    }

    class Area {
        +int id
        +int branchId
        +string name
        +string code
        +decimal surchargePercent
        +string description
    }

    class Table {
        +int id
        +int areaId
        +string tableNumber
        +int capacity
        +int coordX
        +int coordY
        +TableStatus status
        +string qrCodeToken
    }

    class Reservation {
        +int id
        +string bookingCode
        +string customerName
        +string customerPhone
        +int guestCount
        +DateTime reservationTime
        +int preferredAreaId
        +int assignedTableId
        +string hostOtp
        +ReservationStatus status
        +decimal depositAmount
        +DepositStatus depositStatus
        +DateTime createdAt
    }

    class AiTableAllocationEngine {
        +calculateTableFitnessScore(table: Table, res: Reservation) decimal
        +findOptimalTable(reservationId: int) Table
        +autoAllocateUpcomingReservations(leadTimeMinutes: int) List~AllocationResult~
    }

    class ReservationService {
        +createReservation(dto: CreateReservationDto) Reservation
        +confirmDeposit(reservationId: int) boolean
        +assignTable(reservationId: int, tableId: int) boolean
    }

    Area "1" --> "*" Table : locates
    Area "1" --> "*" Reservation : preferred_by
    Table "0..1" --> "*" Reservation : allocated_to
    Reservation --> ReservationStatus : tracks state
    Reservation --> DepositStatus : tracks deposit
    Table --> TableStatus : reflects floor color
    AiTableAllocationEngine --> Table : evaluates
    AiTableAllocationEngine --> Reservation : allocates
    ReservationService --> AiTableAllocationEngine : uses
```

---

### 2.3 Gọi Món Nhóm & Phiên Bàn (Group Cart & Table Session)
*Mô hình hóa phiên bàn ăn được bảo vệ bằng Host OTP và phòng giỏ hàng nhóm chia sẻ thời gian thực qua WebSocket.*

```mermaid
classDiagram
    class SessionStatus {
        <<enumeration>>
        ACTIVE
        COMPLETED
        EXPIRED
    }

    class TableSession {
        +int id
        +int tableId
        +int reservationId
        +string hostPhone
        +string hostOtp
        +SessionStatus status
        +boolean isWalkin
        +DateTime openedAt
        +DateTime closedAt
        +validateHostOtp(inputOtp: string) boolean
    }

    class CartItemDraft {
        +int menuItemId
        +string menuItemName
        +int quantity
        +decimal unitPrice
        +string itemNotes
        +string addedByMemberName
        +DateTime addedAt
    }

    class CollaborativeGroupCart {
        +int sessionId
        +string tableNumber
        +List~CartItemDraft~ items
        +int cartVersion
        +addItem(item: CartItemDraft) void
        +removeItem(menuItemId: int) void
        +clearCart() void
        +getTotalEstimated() decimal
    }

    class CartWebSocketGateway {
        +onClientJoinRoom(client: Socket, sessionId: int) void
        +onAddItem(client: Socket, dto: AddItemDto) void
        +onHostSubmitOrder(client: Socket, otpDto: HostSubmitDto) void
        +broadcastCartUpdate(sessionId: int, cart: CollaborativeGroupCart) void
    }

    class GroupCartService {
        +getCart(sessionId: int) CollaborativeGroupCart
        +addItem(sessionId: int, item: CartItemDraft) CollaborativeGroupCart
        +submitCartToKitchen(sessionId: int, hostOtp: string) Order
    }

    TableSession --> SessionStatus : status
    CollaborativeGroupCart "1" *-- "*" CartItemDraft : holds drafts
    TableSession "1" --> "1" CollaborativeGroupCart : manages
    CartWebSocketGateway --> GroupCartService : delegates actions
    GroupCartService --> TableSession : validates Host OTP
```

---

### 2.4 Trạm Bếp KDS & Vòng Đời Món Ăn (Kitchen KDS Station)
*Mô hình hóa việc phân tách đĩa món theo trạm (Nóng, Nguội, Bar), thao tác 1-chạm cập nhật tiến độ và cơ chế khóa quyền tự hủy.*

```mermaid
classDiagram
    class KitchenStation {
        <<enumeration>>
        HOT_KITCHEN
        COLD_KITCHEN
        BAR
    }

    class ItemStatus {
        <<enumeration>>
        PENDING
        COOKING
        READY
        SERVED
        CANCELLED
    }

    class MenuItem {
        +int id
        +int categoryId
        +string name
        +decimal price
        +string imageUrl
        +KitchenStation station
        +boolean isAvailable
        +int prepTimeMinutes
    }

    class OrderItem {
        +int id
        +int orderId
        +int menuItemId
        +int quantity
        +decimal unitPrice
        +string itemNotes
        +ItemStatus itemStatus
        +string cancelReason
        +string cancelledByActor
        +DateTime createdAt
        +DateTime updatedAt
        +isSelfCancellable() boolean
    }

    class Order {
        +int id
        +int sessionId
        +string orderNumber
        +string status
        +string notes
        +DateTime createdAt
    }

    class KdsStationDispatcher {
        +dispatchOrderItems(order: Order) Map~KitchenStation, List~OrderItem~~
        +filterStationQueue(station: KitchenStation) List~OrderItem~
    }

    class KitchenKdsService {
        +markCooking(itemId: int, chefId: int) boolean
        +markReady(itemId: int, chefId: int) boolean
        +toggleMenuItemStock(menuItemId: int, isAvailable: boolean) boolean
    }

    MenuItem --> KitchenStation : assigned to
    OrderItem --> ItemStatus : lifecycle
    OrderItem --> MenuItem : references
    Order "1" *-- "*" OrderItem : contains
    KdsStationDispatcher --> OrderItem : routes
    KitchenKdsService --> OrderItem : updates state
```

---

### 2.5 Thanh Toán Tại Bàn & Webhook VietQR (Billing & Invoices)
*Mô hình hóa bảng kê thanh toán trực tiếp tại bàn (Pre-bill), cấn trừ 100% tiền cọc, tính VAT và xác nhận qua VietQR Webhook.*

```mermaid
classDiagram
    class Invoice {
        +int id
        +int sessionId
        +string invoiceNumber
        +decimal subtotal
        +decimal depositDeducted
        +decimal vatRate
        +decimal vatAmount
        +decimal surchargeAmount
        +decimal totalAmount
        +string paymentMethod
        +string paymentStatus
        +string vietqrReference
        +DateTime paidAt
        +DateTime createdAt
    }

    class InvoicePreview {
        +int sessionId
        +string tableNumber
        +List~OrderItemSummary~ consumedItems
        +decimal subtotal
        +decimal depositDeducted
        +decimal vatAmount
        +decimal surchargeAmount
        +decimal finalAmountDue
        +string dynamicVietQrUrl
    }

    class VietQrWebhookPayload {
        +string gateway
        +string transactionDate
        +string accountNo
        +decimal amount
        +string content
        +string referenceCode
        +string signature
    }

    class BillingService {
        +openInvoice(sessionId: int) Invoice
        +recalculate(sessionId: int) Invoice
        +computePreBill(sessionId: int) InvoicePreview
        +handleBankWebhook(payload: VietQrWebhookPayload) boolean
    }

    class VietQrService {
        +generateDynamicPaymentQr(invoice: Invoice) string
        +verifySignature(payload: VietQrWebhookPayload) boolean
    }

    InvoicePreview --> Invoice : creates blueprint
    BillingService --> Invoice : manages lifecycle
    BillingService --> VietQrService : generates payment QR
    BillingService --> VietQrWebhookPayload : consumes
```

---

### 2.6 Kiểm Toán An Toàn & Chuông Gọi Phục Vụ (Audit Logs & Service Calls)
*Mô hình hóa lưu vết kiểm toán bất biến qua PostgreSQL Triggers và tiếp nhận, phân luồng yêu cầu phục vụ qua Staff Concierge App.*

```mermaid
classDiagram
    class ActorType {
        <<enumeration>>
        GUEST
        STAFF
        AI_SYSTEM
    }

    class ServiceCallType {
        <<enumeration>>
        CANCEL_COOKING_ITEM
        EXTRA_ICE_CONDIMENT
        CLEAN_TABLE
        GENERAL_HELP
    }

    class ServiceCallStatus {
        <<enumeration>>
        PENDING
        ACKNOWLEDGED
        RESOLVED
    }

    class AuditLog {
        +int id
        +string action
        +ActorType actorType
        +string actorId
        +int sessionId
        +string oldValuesJson
        +string newValuesJson
        +string reason
        +DateTime createdAt
    }

    class ServiceCall {
        +int id
        +int sessionId
        +int tableId
        +ServiceCallType callType
        +string details
        +ServiceCallStatus status
        +int resolvedBy
        +DateTime createdAt
        +DateTime resolvedAt
    }

    class SecurityAuditRepository {
        +queryLogs(filter: AuditFilterDto) List~AuditLog~
        +verifyImmutabilityIntegrity() boolean
    }

    class StaffConciergeService {
        +createServiceCall(dto: ServiceCallDto) ServiceCall
        +acknowledgeCall(callId: int, staffId: int) boolean
        +resolveCall(callId: int, staffId: int) boolean
    }

    AuditLog --> ActorType : actor
    ServiceCall --> ServiceCallType : type
    ServiceCall --> ServiceCallStatus : state
    SecurityAuditRepository --> AuditLog : queries
    StaffConciergeService --> ServiceCall : orchestrates
```

---

## 3. Sequence Diagrams (Sơ Đồ Tuần Tự Nghiệp Vụ)

### 3.1 Luồng Đặt Bàn Trực Tuyến, Chọn Ưu Tiên Mềm & Cọc VietQR Động
*Luồng khách gửi yêu cầu đặt bàn $\rightarrow$ kiểm tra điều kiện cọc $\rightarrow$ sinh VietQR động $\rightarrow$ Webhook ngân hàng xác nhận (`PENDING` → `PENDING_ALLOCATION`) $\rightarrow$ gửi SMS vé điện tử kèm Host OTP $\rightarrow$ AI chốt bàn ở mốc T-60.*

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Thực Khách
    participant Web as Web 1-Page / Chatbot
    participant ResCtrl as ReservationController
    participant DepService as DepositService
    participant Bank as Cổng VietQR / Ngân Hàng
    participant DB as PostgreSQL 16
    participant SMS as SMS / Zalo Gateway

    Guest->>Web: Điền form đặt bàn (Số khách, giờ, Vị trí ưu tiên mềm)
    Web->>ResCtrl: POST /api/v1/reservations
    ResCtrl->>DepService: Kiểm tra điều kiện cọc (Đoàn >= 6 người hoặc VIP)
    alt Cần thanh toán cọc (500,000 đ)
        DepService->>Bank: Sinh mã VietQR động với nội dung "SR-BKxxxx"
        Bank-->>DepService: Trả về mã VietQR & URL thanh toán
        DepService->>DB: INSERT reservation (status: PENDING, deposit_status: PENDING, host_otp)
        ResCtrl-->>Web: Trả về Modal mã VietQR + Đếm ngược 30 phút
        Guest->>Bank: Quét mã VietQR chuyển khoản 500,000 đ
        Bank->>ResCtrl: POST /api/v1/payments/webhook (Báo thanh toán thành công)
        ResCtrl->>DB: UPDATE reservation (deposit_status: PAID, status: PENDING_ALLOCATION)
    else Không cần cọc
        ResCtrl->>DB: INSERT reservation (status: PENDING_ALLOCATION, deposit_status: NONE, host_otp)
    end
    ResCtrl->>SMS: Gửi SMS vé điện tử BK-xxxx & Host OTP bí mật
    SMS-->>Guest: Khách nhận tin nhắn SMS xác nhận kèm mã Host OTP
    ResCtrl-->>Web: Hiển thị Vé Điện Tử (Booking Ticket) kèm Host OTP
    Note over ResCtrl, SMS: Mốc T-60 phút: aiTableAllocator gán bàn (CONFIRMED, bàn RESERVED) và SMS mã bàn chính thức
```

---

### 3.2 Luồng Quét QR Bàn Mở Menu, Giỏ Hàng Nhóm & Host OTP Chốt Đơn Gửi Bếp
*Luồng chủ bàn nhập Host OTP mở hóa đơn chung $\rightarrow$ mọi người quét QR xem Menu/Order list và thêm món vào giỏ nhóm $\rightarrow$ Chủ bàn nhập Host OTP gửi bếp $\rightarrow$ món cộng dồn vào hóa đơn chung và tách đơn theo trạm.*

```mermaid
sequenceDiagram
    autonumber
    actor Guests as Khách Tại Bàn (Bạn bè)
    actor Host as Chủ Bàn (Host)
    participant QRWeb as Web App Quét QR
    participant WS as WebSocket Gateway
    participant OrderCtrl as OrderController
    participant KdsDispatch as KDS Dispatcher
    participant DB as PostgreSQL 16

    Host->>QRWeb: Quét QR & nhập Host OTP (POST /api/v1/sessions/check-in)
    QRWeb->>OrderCtrl: Mở phiên & hóa đơn chung của bàn
    OrderCtrl->>DB: INSERT table_sessions & invoices (payment_status: OPEN)
    Guests->>QRWeb: Quét mã QR dán trên mặt bàn
    QRWeb->>OrderCtrl: GET /api/v1/sessions/current [X-Table-Token] (Không cần OTP)
    OrderCtrl->>DB: Truy vấn Thực đơn & Order List hiện tại của bàn
    DB-->>QRWeb: Hiển thị danh mục món & danh sách các món bàn đã gọi
    
    Guests->>QRWeb: Bấm thêm món "Bò Wagyu A5" vào giỏ hàng nhóm
    QRWeb->>WS: Emit 'add_cart_item' {sessionId, menuItemId, qty, notes}
    WS->>WS: Broadcast 'cart_updated' đến toàn bộ thiết bị cùng bàn
    QRWeb-->>Host: Màn hình của Host hiển thị giỏ hàng nhóm cập nhật realtime

    Host->>QRWeb: Bấm "Chốt đơn gửi bếp"
    QRWeb-->>Host: Yêu cầu nhập mã Host OTP (4 số bí mật)
    Host->>QRWeb: Nhập Host OTP
    QRWeb->>OrderCtrl: POST /api/v1/orders/submit {sessionId, hostOtp, items}
    OrderCtrl->>DB: Xác thực Host OTP với table_sessions
    alt OTP Hợp lệ
        OrderCtrl->>DB: INSERT orders & order_items (status: PENDING)
        OrderCtrl->>DB: UPDATE invoices (cộng dồn subtotal, VAT, total) — hóa đơn chung đang OPEN
        OrderCtrl->>KdsDispatch: Tách đĩa món về các trạm bếp chuyên biệt
        KdsDispatch->>WS: Broadcast thẻ order mới tới màn hình KDS Bếp
        OrderCtrl->>WS: Broadcast 'invoice_updated' tới mọi thiết bị cùng bàn
        OrderCtrl-->>QRWeb: Báo chốt đơn thành công, giỏ hàng reset về 0
    else OTP Sai
        OrderCtrl-->>QRWeb: Báo lỗi "Mã OTP không đúng. Chỉ chủ bàn mới được gửi bếp!"
    end
```

---

### 3.3 Luồng Trạm Bếp KDS 1-Chạm (COOKING / READY) & Báo Hết Món Tức Thì
*Luồng đầu bếp nhận order $\rightarrow$ chạm 1 chuyển `COOKING` (khóa tự hủy của khách) $\rightarrow$ chạm 2 chuyển `READY` (rung chuông báo bồi bàn ra món).*

```mermaid
sequenceDiagram
    autonumber
    actor Chef as Đầu Bếp Trạm Nóng
    participant KdsUI as Màn Hình KDS Bếp
    participant KdsCtrl as KitchenKdsController
    participant WS as WebSocket Gateway
    participant DB as PostgreSQL 16
    actor Staff as Nhân Viên Phục Vụ
    actor Guest as Khách Tại Bàn

    WS->>KdsUI: Đẩy thẻ order mới (Món: Bò Wagyu A5 - Bàn: T-04, Ghi chú: Ít chín)
    Note over Chef, KdsUI: Chạm lần 1: Bắt đầu chế biến
    Chef->>KdsUI: Chạm vào thẻ món trên màn hình cảm ứng
    KdsUI->>KdsCtrl: PATCH /api/v1/kds/items/{id}/status {status: 'COOKING'}
    KdsCtrl->>DB: UPDATE order_items SET item_status = 'COOKING'
    KdsCtrl->>WS: Broadcast 'item_status_changed' {id, status: 'COOKING'}
    WS-->>Guest: Web khách cập nhật: Nút "Hủy món" bị KHÓA lại
    
    Note over Chef, KdsUI: Chạm lần 2: Nấu xong, sẵn sàng ra món
    Chef->>KdsUI: Chạm lần 2 xác nhận hoàn tất món
    KdsUI->>KdsCtrl: PATCH /api/v1/kds/items/{id}/status {status: 'READY'}
    KdsCtrl->>DB: UPDATE order_items SET item_status = 'READY'
    KdsCtrl->>WS: Phát tín hiệu âm thanh & rung chuông Staff Concierge App
    WS-->>Staff: Rung chuông điện thoại: "Bàn T-04: Món Bò Wagyu A5 đã READY!"
    Staff->>Chef: Đến trạm lấy đĩa món bưng ra bàn cho khách
```

---

### 3.4 Luồng Pay-at-Table Khấu Trừ 100% Cọc & Bàn Tự Động Chuyển DIRTY
*Luồng chủ bàn chốt hóa đơn chung đang mở $\rightarrow$ hệ thống tự động trừ cọc $\rightarrow$ khách quét VietQR $\rightarrow$ Webhook báo `PAID` $\rightarrow$ Trigger CSDL tự chuyển bàn sang `DIRTY`.*

```mermaid
sequenceDiagram
    autonumber
    actor Host as Chủ Bàn (Host)
    participant QRWeb as Web App Gọi Món
    participant InvCtrl as InvoiceController
    participant Bank as Cổng VietQR / Webhook
    participant DB as PostgreSQL 16 (Trigger)
    participant FloorMap as Sơ Đồ Mặt Bằng 2D
    actor Staff as Nhân Viên Phục Vụ

    Host->>QRWeb: Bấm "Thanh toán hóa đơn tại bàn"
    QRWeb->>InvCtrl: GET /api/v1/invoices/preview/{sessionId}
    InvCtrl->>DB: Đọc hóa đơn chung đang OPEN (đã cộng dồn mọi đợt gửi bếp)
    DB-->>InvCtrl: Tiền món: 1,255,000 đ | VAT 8%: 100,400 đ | Cọc: -500,000 đ | Phải thu: 855,400 đ
    InvCtrl-->>QRWeb: Hiển thị Live Pre-Bill
    Host->>QRWeb: Xác nhận thanh toán bằng VietQR
    QRWeb->>InvCtrl: POST /api/v1/invoices/checkout {sessionId, hostOtp, payment_method: VIETQR}
    InvCtrl->>DB: UPDATE invoices SET payment_status = 'AWAITING_PAYMENT' (chốt hóa đơn chung, khóa gọi thêm)
    InvCtrl-->>QRWeb: Mã VietQR động (khóa số tiền 855,400 đ)

    Host->>Bank: Dùng App ngân hàng quét VietQR chuyển 855,400 đ
    Bank->>InvCtrl: POST /api/v1/payments/webhook {status: 'PAID', ref: 'TXN-9988'}
    InvCtrl->>DB: UPDATE invoices SET payment_status = 'PAID'
    
    Note over DB: Trigger "trg_table_dirty_after_payment" tự động kích hoạt
    DB->>DB: UPDATE tables SET status = 'DIRTY'
    DB->>DB: UPDATE table_sessions SET status = 'COMPLETED'
    
    InvCtrl-->>QRWeb: Hiển thị Hóa Đơn Điện Tử E-Receipt thành công
    InvCtrl->>FloorMap: Cập nhật màu bàn T-04 từ Đỏ (OCCUPIED) sang Đen (DIRTY)
    InvCtrl->>Staff: Đẩy task lên Staff Concierge: "Bàn T-04 cần dọn dẹp"
    Staff->>Staff: Dọn sạch bàn và bấm "Xác nhận dọn xong"
    Staff->>DB: POST /api/v1/tables/{id}/clean -> Bàn chuyển về Xanh (AVAILABLE)
```

---

### 3.5 Luồng Khách Tự Hủy Món PENDING vs Nhân Viên Can Thiệp Món COOKING
*Phân nhánh: Món `PENDING` cho phép khách tự hủy ngay $\leftrightarrow$ Món `COOKING` bị Trigger CSDL chặn lại, bắt buộc chuông gọi nhân viên hỗ trợ có lý do giải trình.*

```mermaid
sequenceDiagram
    autonumber
    actor Guest as Khách Hàng
    participant QRWeb as Web App Quét QR
    participant OrderCtrl as OrderController
    participant DB as PostgreSQL 16
    participant Trigger as Trigger Database
    actor Staff as Nhân Viên Phục Vụ
    participant StaffApp as Staff Concierge App

    alt Trường hợp 1: Món đang PENDING (Chưa nấu)
        Guest->>QRWeb: Bấm nút "Hủy món" (Bia Thủ Công - PENDING)
        QRWeb->>OrderCtrl: POST /api/v1/orders/items/{id}/cancel {reason: 'Đổi món khác'}
        OrderCtrl->>DB: UPDATE order_items SET item_status = 'CANCELLED', cancelled_by_actor = 'GUEST'
        Trigger->>DB: Tự động ghi bản ghi vào "audit_logs" (Actor: GUEST, Action: CANCEL_ITEM_PENDING)
        OrderCtrl->>DB: UPDATE invoices (recalculate — trừ món khỏi hóa đơn chung)
        OrderCtrl-->>QRWeb: Trừ tiền món ra khỏi hóa đơn chung tức thì
    else Trường hợp 2: Món đang COOKING (Bếp đang nấu)
        Guest->>QRWeb: Bấm hủy đĩa "Bò Wagyu A5" (Đang COOKING)
        Note over QRWeb, Trigger: Hệ thống khóa nút tự hủy trực tiếp
        QRWeb-->>Guest: Thông báo "Món đang chế biến. Vui lòng gọi nhân viên hỗ trợ!"
        Guest->>QRWeb: Bấm "Chuông gọi phục vụ" chọn lý do: "Hủy món đang nấu"
        QRWeb->>OrderCtrl: POST /api/v1/service-calls {call_type: CANCEL_COOKING_ITEM, order_item_id}
        OrderCtrl->>StaffApp: Rung chuông cảnh báo: "Bàn T-04 yêu cầu hủy món đang COOKING"
        Staff->>Staff: Đến bàn trao đổi với khách và vào bếp kiểm tra
        Staff->>StaffApp: Nhập mã PIN nhân viên + Lý do: "Khách có việc gấp về sớm"
        StaffApp->>OrderCtrl: POST /api/v1/orders/items/{id}/staff-cancel {staffId, reason}
        OrderCtrl->>DB: UPDATE order_items SET item_status = 'CANCELLED', cancelled_by_actor = 'STAFF'
        Trigger->>DB: Ghi log kiểm toán bắt buộc lý do (Actor: STAFF, Action: CANCEL_ITEM_COOKING)
        OrderCtrl-->>StaffApp: Xác nhận hủy món thành công
    end
```

---

### 3.6 Luồng Xử Lý No-Show Quá Giờ Hẹn, Phạt Cọc & Nhả Bàn AVAILABLE
*Luồng Cron Worker quét định kỳ $\rightarrow$ phát hiện đơn trễ quá 20 phút $\rightarrow$ tự động phạt 100% cọc $\rightarrow$ cập nhật đơn `NO_SHOW` $\rightarrow$ nhả bàn về `AVAILABLE` cho AI đón khách tiếp.*

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Auto-Release Cron Worker (Mỗi phút)
    participant ResService as ReservationService
    participant DB as PostgreSQL 16
    participant FloorMap as Sơ Đồ Mặt Bằng 2D
    participant SMS as SMS Gateway
    actor Customer as Khách Trễ Hẹn

    Note over Cron, Customer: Mốc +15 phút chưa check-in: gửi SMS cảnh báo còn 5 phút (BR-08)
    Cron->>ResService: Kích hoạt scanOverdueReservations()
    ResService->>DB: SELECT * FROM reservations WHERE status = 'CONFIRMED' AND reservation_time < NOW() - INTERVAL '20 minutes'
    DB-->>ResService: Trả về đơn đặt bàn "BK-8921" (Quá giờ hẹn 22 phút, bàn T-08)
    
    Note over ResService, DB: Thực hiện phạt 100% tiền cọc & hủy đơn No-Show
    ResService->>DB: UPDATE reservations SET status = 'NO_SHOW', deposit_status = 'FORFEITED'
    ResService->>DB: INSERT audit_logs (NO_SHOW_FORFEIT, actor: AI_SYSTEM, BK-8921, 500,000 đ) — cùng transaction
    
    Note over ResService, FloorMap: Thu hồi bàn ăn về trạng thái sẵn sàng đón khách
    ResService->>DB: UPDATE tables SET status = 'AVAILABLE' WHERE id = assigned_table_id
    ResService->>FloorMap: Chuyển màu bàn T-08 từ Vàng cam (RESERVED) sang Xanh lá (AVAILABLE)
    
    ResService->>SMS: Gửi SMS thông báo quá giờ hẹn và hủy chỗ
    SMS-->>Customer: "SmartRestaurant: Quý khách trễ quá 20 phút. Đơn BK-8921 đã hủy và tiền cọc được xử lý theo quy định."
```
