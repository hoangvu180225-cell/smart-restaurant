import React, { useState, useMemo } from 'react';
import { 
  QrCode, 
  Search, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle, 
  Clock, 
  BellRing, 
  CreditCard, 
  Lock, 
  AlertCircle, 
  Sparkles, 
  ChevronRight,
  X,
  Send,
  Users
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export default function ScanToOrderPage() {
  const { 
    tables, 
    menu, 
    orders, 
    activeTableId, 
    submitCartOrder, 
    cancelOrderItem, 
    callService, 
    payAtTable 
  } = useRestaurant();

  const currentTable = tables.find(t => t.id === activeTableId) || tables[2]; // Mặc định Bàn 03

  // State
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([
    { id: 'm1', name: 'Khởi Set Menu (Cá chẽm sốt khế)', price: 790000, qty: 1, orderedBy: 'Hoàng (Host)', note: '' }
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState('Hoàng (Host)');
  const [selectedDishForAdd, setSelectedDishForAdd] = useState(null);
  const [dishNote, setDishNote] = useState('');
  const [dishQty, setDishQty] = useState(1);

  // Modals
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [hostOtpInput, setHostOtpInput] = useState(currentTable.hostOtp || '8921');
  const [otpError, setOtpError] = useState('');
  const [showBellModal, setShowBellModal] = useState(false);
  const [bellType, setBellType] = useState('Thêm đá & Khăn lạnh');
  const [bellNote, setBellNote] = useState('');
  const [bellSentNotice, setBellSentNotice] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [paySuccessNotice, setPaySuccessNotice] = useState(false);

  // Lọc món
  const categories = ['ALL', 'Set Menu Trứ Danh', 'Món Khai Vị', 'Món Chính Đương Đại', 'Hầm Rượu Vang & Đồ Uống'];
  
  const filteredMenu = useMemo(() => {
    return menu.filter(item => {
      const matchCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menu, selectedCategory, searchQuery]);

  // Các order của bàn này
  const tableOrders = orders.filter(ord => ord.tableId === currentTable.id);
  const allOrderedItems = tableOrders.flatMap(ord => ord.items.map(i => ({ ...i, orderId: ord.id })));

  // Tính tiền
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const orderedSubtotal = allOrderedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const depositPaid = currentTable.depositPaid || 0;
  const grandTotal = orderedSubtotal;
  const remainingToPay = Math.max(0, grandTotal - depositPaid);

  // Thêm vào giỏ
  const handleOpenAddModal = (dish) => {
    if (dish.isOutOfStock) return;
    setSelectedDishForAdd(dish);
    setDishQty(1);
    setDishNote('');
  };

  const handleConfirmAddToCart = () => {
    if (!selectedDishForAdd) return;
    setCart(prev => {
      const existingIdx = prev.findIndex(i => i.id === selectedDishForAdd.id && i.note === dishNote && i.orderedBy === currentUser);
      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx].qty += dishQty;
        return copy;
      }
      return [...prev, {
        id: selectedDishForAdd.id,
        name: selectedDishForAdd.name,
        price: selectedDishForAdd.price,
        qty: dishQty,
        orderedBy: currentUser,
        note: dishNote,
        station: selectedDishForAdd.station
      }];
    });
    setSelectedDishForAdd(null);
    setIsCartOpen(true);
  };

  const updateCartQty = (idx, delta) => {
    setCart(prev => {
      const copy = [...prev];
      copy[idx].qty += delta;
      if (copy[idx].qty <= 0) {
        return copy.filter((_, i) => i !== idx);
      }
      return copy;
    });
  };

  // Submit đơn qua Host OTP
  const handleSubmitCart = (e) => {
    e.preventDefault();
    setOtpError('');
    const result = submitCartOrder(currentTable.id, cart, hostOtpInput);
    if (result.success) {
      setCart([]);
      setShowOtpModal(false);
      setIsCartOpen(false);
    } else {
      setOtpError(result.message);
    }
  };

  // Bấm chuông phục vụ
  const handleSendBell = () => {
    callService(currentTable.id, bellType, bellNote);
    setShowBellModal(false);
    setBellSentNotice(true);
    setTimeout(() => setBellSentNotice(false), 4000);
  };

  // Xác nhận Pay-at-table
  const handleConfirmPay = () => {
    payAtTable(currentTable.id, grandTotal, depositPaid);
    setShowPayModal(false);
    setPaySuccessNotice(true);
  };

  return (
    <div className="order-app-container">
      {/* 1. Header Bàn & Thông tin phiên */}
      <header className="order-header-bar">
        <div className="order-header-info">
          <div className="table-chip">
            <span className="chip-table-name">{currentTable.name}</span>
            <span className="chip-area">{currentTable.area}</span>
          </div>

          <div className="session-stats">
            <span className="session-id">Phiên: #SESS-{currentTable.id}992</span>
            {depositPaid > 0 && (
              <span className="deposit-tag">Đã cọc: -{depositPaid.toLocaleString('vi-VN')}đ</span>
            )}
          </div>
        </div>

        {/* Nút chuông phục vụ thông minh & Thanh toán */}
        <div className="order-header-actions">
          <button 
            className="btn-order-bell"
            onClick={() => setShowBellModal(true)}
            title="Chuông gọi phục vụ thông minh"
          >
            <BellRing size={16} />
            <span className="bell-btn-text">Gọi Phục Vụ</span>
          </button>

          {orderedSubtotal > 0 && (
            <button 
              className="btn-order-pay"
              onClick={() => setShowPayModal(true)}
            >
              <CreditCard size={16} />
              <span>Thanh Toán ({remainingToPay.toLocaleString('vi-VN')}đ)</span>
            </button>
          )}
        </div>
      </header>

      {/* Thông báo chuông / thanh toán */}
      {bellSentNotice && (
        <div className="alert-banner-toast">
          <CheckCircle size={18} />
          <span>Đã gửi tín hiệu chuông đến nhân viên sàn! Vui lòng chờ giây lát.</span>
        </div>
      )}
      {paySuccessNotice && (
        <div className="alert-banner-toast success">
          <CheckCircle size={18} />
          <span>Thanh toán tại bàn hoàn tất! Cảm ơn quý khách đã dùng bữa tại SmartRestaurant.</span>
        </div>
      )}

      {/* 2. Banner chào mừng & Trạng thái giỏ hàng nhóm */}
      <div className="group-cart-banner">
        <div className="group-left">
          <Users size={16} />
          <span>Bạn đang đặt món với tư cách:</span>
          <select 
            value={currentUser} 
            onChange={(e) => setCurrentUser(e.target.value)}
            className="current-user-select"
          >
            <option value="Hoàng (Host)">Hoàng (Host - Chủ Bàn)</option>
            <option value="Minh Thảo">Minh Thảo (Bạn đi cùng)</option>
            <option value="Anh Tuấn">Anh Tuấn (Bạn đi cùng)</option>
          </select>
        </div>
        <div className="group-right">
          <span>Giỏ hàng đồng bộ trực tiếp cho toàn bàn</span>
        </div>
      </div>

      {/* 3. Thanh tìm kiếm & Tabs Danh Mục */}
      <div className="menu-filter-section">
        <div className="menu-search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Tìm món ngon, rượu vang, khai vị..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="btn-clear-search">✕</button>
          )}
        </div>

        <div className="category-scroll-tabs">
          {categories.map(cat => (
            <button 
              key={cat} 
              className={`cat-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'ALL' ? 'Tất Cả Món' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Danh Sách Món Ăn (Menu Grid) */}
      <main className="menu-items-grid">
        {filteredMenu.map(dish => (
          <div 
            key={dish.id} 
            className={`dish-card ${dish.isOutOfStock ? 'dish-out-of-stock' : ''}`}
          >
            <div className="dish-img-container">
              <img src={dish.image} alt={dish.name} className="dish-card-img" />
              {dish.tag && !dish.isOutOfStock && (
                <span className="dish-tag-badge">{dish.tag}</span>
              )}
              {dish.isOutOfStock && (
                <div className="dish-out-overlay">
                  <span>TẠM HẾT MÓN</span>
                </div>
              )}
            </div>

            <div className="dish-info-content">
              <h3 className="dish-title">{dish.name}</h3>
              <p className="dish-desc">{dish.description}</p>
              
              <div className="dish-footer-row">
                <span className="dish-price">{dish.price.toLocaleString('vi-VN')} đ</span>
                
                <button 
                  className="btn-add-dish"
                  disabled={dish.isOutOfStock}
                  onClick={() => handleOpenAddModal(dish)}
                >
                  <Plus size={16} />
                  <span>{dish.isOutOfStock ? 'Hết món' : 'Thêm'}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </main>

      {/* 5. Live Item Tracker (Món đã gửi vào bếp) */}
      {allOrderedItems.length > 0 && (
        <section className="live-order-tracker-card">
          <div className="tracker-header">
            <div className="tracker-title-group">
              <Clock size={18} className="tracker-clock-icon" />
              <h3>Tiến Trình Ra Món Tại Bếp ({allOrderedItems.length} món)</h3>
            </div>
            <span className="tracker-desc">Tự động cập nhật thời gian thực từ trạm bếp KDS</span>
          </div>

          <div className="ordered-items-list">
            {allOrderedItems.map(item => (
              <div key={item.id} className="ordered-item-row">
                <div className="ordered-item-main">
                  <span className="ordered-qty">{item.qty}x</span>
                  <div className="ordered-names">
                    <span className="ordered-dish-name">{item.name}</span>
                    <span className="ordered-by-tag">Đặt bởi: {item.orderedBy} {item.note ? `· "${item.note}"` : ''}</span>
                  </div>
                </div>

                <div className="ordered-item-status-col">
                  {item.status === 'PENDING' && (
                    <div className="status-pending-group">
                      <span className="badge-status-pending">Chờ Bếp Nấu</span>
                      {/* US10: Khách tự bấm hủy món PENDING */}
                      <button 
                        className="btn-cancel-pending"
                        onClick={() => cancelOrderItem(item.orderId, item.id, 'Khách tự hủy trên App')}
                        title="Tự bấm hủy không cần gọi bồi bàn"
                      >
                        <Trash2 size={13} /> Hủy món
                      </button>
                    </div>
                  )}

                  {item.status === 'COOKING' && (
                    <div className="status-cooking-group">
                      <span className="badge-status-cooking">Đang Chế Biến</span>
                      {/* US11: Món đang nấu thì khóa tự hủy */}
                      <span className="locked-cancel-tip" title="Món đang nấu, cần gọi phục vụ nếu muốn can thiệp">
                        <Lock size={12} /> Đã khóa hủy
                      </span>
                    </div>
                  )}

                  {item.status === 'READY' && (
                    <span className="badge-status-ready">
                      <CheckCircle size={14} /> Món Sẵn Sàng (Đang mang ra)
                    </span>
                  )}

                  {item.status === 'SERVED' && (
                    <span className="badge-status-served">Đã Phục Vụ</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Thanh nổi Giỏ Hàng Nhóm (Floating Group Cart Bar) */}
      {cart.length > 0 && !isCartOpen && (
        <div className="floating-cart-bar" onClick={() => setIsCartOpen(true)}>
          <div className="cart-bar-left">
            <div className="cart-icon-wrapper">
              <ShoppingBag size={20} />
              <span className="cart-badge-count">{cart.reduce((s, i) => s + i.qty, 0)}</span>
            </div>
            <div className="cart-bar-summary">
              <span className="cart-bar-lbl">Giỏ hàng nhóm của bàn</span>
              <span className="cart-bar-price">{cartSubtotal.toLocaleString('vi-VN')} đ</span>
            </div>
          </div>

          <button className="btn-open-cart">
            <span>Xem Giỏ & Gửi Bếp</span>
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* 7. Drawer Giỏ Hàng Nhóm */}
      {isCartOpen && (
        <div className="cart-drawer-backdrop" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="cart-drawer-header">
              <div className="drawer-title-group">
                <ShoppingBag size={20} />
                <h3>Giỏ Hàng Nhóm — {currentTable.name}</h3>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="btn-close-drawer">
                <X size={20} />
              </button>
            </div>

            <div className="cart-drawer-body">
              {cart.map((item, idx) => (
                <div key={idx} className="cart-item-row">
                  <div className="cart-item-left">
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-meta">
                      {item.price.toLocaleString('vi-VN')}đ · Người thêm: <strong>{item.orderedBy}</strong>
                    </span>
                    {item.note && <span className="cart-item-note">Ghi chú: {item.note}</span>}
                  </div>

                  <div className="cart-item-actions">
                    <button onClick={() => updateCartQty(idx, -1)} className="btn-qty">
                      <Minus size={14} />
                    </button>
                    <span className="cart-qty-val">{item.qty}</span>
                    <button onClick={() => updateCartQty(idx, 1)} className="btn-qty">
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-total-row">
                <span>Tổng tiền giỏ:</span>
                <span className="cart-total-price">{cartSubtotal.toLocaleString('vi-VN')} đ</span>
              </div>

              {/* US08: Bấm gửi bếp mở Host OTP */}
              <button 
                className="btn-submit-kitchen"
                onClick={() => setShowOtpModal(true)}
              >
                <Lock size={16} />
                <span>Chốt Đơn Gửi Bếp (Yêu Cầu Host OTP)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Modal Thêm Món & Ghi Chú */}
      {selectedDishForAdd && (
        <div className="kds-modal-backdrop" onClick={() => setSelectedDishForAdd(null)}>
          <div className="add-dish-modal" onClick={(e) => e.stopPropagation()}>
            <div className="add-dish-header">
              <h3>{selectedDishForAdd.name}</h3>
              <button onClick={() => setSelectedDishForAdd(null)} className="btn-close-modal">✕</button>
            </div>

            <div className="add-dish-body">
              <div className="qty-selector-row">
                <span>Số lượng:</span>
                <div className="qty-controls">
                  <button onClick={() => setDishQty(Math.max(1, dishQty - 1))}>-</button>
                  <span>{dishQty}</span>
                  <button onClick={() => setDishQty(dishQty + 1)}>+</button>
                </div>
              </div>

              <div className="note-input-row">
                <label>Ghi chú cho đầu bếp:</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Ít ớt, không hành tây, thịt tái chín vừa..."
                  value={dishNote}
                  onChange={(e) => setDishNote(e.target.value)}
                />
              </div>

              <div className="orderer-row">
                <span>Người gọi món:</span>
                <strong>{currentUser}</strong>
              </div>
            </div>

            <div className="add-dish-footer">
              <button onClick={handleConfirmAddToCart} className="btn-confirm-add">
                Thêm Vào Giỏ ({(selectedDishForAdd.price * dishQty).toLocaleString('vi-VN')} đ)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. Modal Nhập Host OTP (US08) */}
      {showOtpModal && (
        <div className="kds-modal-backdrop" onClick={() => setShowOtpModal(false)}>
          <div className="otp-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="otp-modal-header">
              <Lock size={24} className="otp-lock-icon" />
              <h3>Xác Thực Mã Host OTP</h3>
              <p>Mã bảo mật gồm 4 chữ số do chủ bàn nắm giữ để tránh người lạ quét trộm mã QR phá hoại đơn.</p>
            </div>

            <form onSubmit={handleSubmitCart} className="otp-form">
              <div className="otp-input-box">
                <input 
                  type="text" 
                  maxLength={6}
                  value={hostOtpInput}
                  onChange={(e) => setHostOtpInput(e.target.value)}
                  placeholder="Nhập mã OTP..."
                  autoFocus
                />
              </div>
              <span className="otp-hint">Mã OTP mẫu của bàn này là: <strong>{currentTable.hostOtp || '8921'}</strong></span>

              {otpError && (
                <div className="otp-error-msg">
                  <AlertCircle size={15} />
                  <span>{otpError}</span>
                </div>
              )}

              <div className="otp-btn-group">
                <button type="button" onClick={() => setShowOtpModal(false)} className="btn-cancel-otp">
                  Hủy
                </button>
                <button type="submit" className="btn-confirm-otp">
                  <Send size={15} />
                  <span>Xác Nhận & Gửi Bếp</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. Modal Chuông Phục Vụ Thông Minh (US12) */}
      {showBellModal && (
        <div className="kds-modal-backdrop" onClick={() => setShowBellModal(false)}>
          <div className="bell-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="bell-modal-header">
              <BellRing size={24} className="bell-ring-icon" />
              <h3>Chuông Gọi Phục Vụ Thông Minh</h3>
              <p>Yêu cầu sẽ được chuyển tức thời đến máy tính bảng nhân viên sàn.</p>
            </div>

            <div className="bell-options-grid">
              {[
                'Thêm đá & Khăn lạnh',
                'Xin thêm gia vị / Nước mắm / Ớt',
                'Dọn bớt đĩa bát trống',
                'Cần hỗ trợ tư vấn rượu',
                'Yêu cầu kiểm tra tiến độ món'
              ].map(opt => (
                <button 
                  key={opt}
                  className={`btn-bell-opt ${bellType === opt ? 'active' : ''}`}
                  onClick={() => setBellType(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="bell-note-input">
              <label>Ghi chú thêm (Tùy chọn):</label>
              <input 
                type="text" 
                placeholder="Ví dụ: Cần 3 ly đá không ống hút..."
                value={bellNote}
                onChange={(e) => setBellNote(e.target.value)}
              />
            </div>

            <div className="bell-btn-group">
              <button onClick={() => setShowBellModal(false)} className="btn-bell-cancel">
                Đóng
              </button>
              <button onClick={handleSendBell} className="btn-bell-send">
                <Send size={15} />
                <span>Rung Chuông Phục Vụ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. Modal Pay-at-Table & VietQR Động (US13) */}
      {showPayModal && (
        <div className="kds-modal-backdrop" onClick={() => setShowPayModal(false)}>
          <div className="pay-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="pay-modal-header">
              <CreditCard size={24} />
              <h3>Tự Thanh Toán Tại Bàn (Pay-at-Table)</h3>
              <p>Khấu trừ tự động 100% tiền cọc giữ chỗ trước đó.</p>
            </div>

            <div className="bill-breakdown">
              <div className="bill-row">
                <span>Tổng tiền món ăn đã dùng ({allOrderedItems.length} món):</span>
                <strong>{orderedSubtotal.toLocaleString('vi-VN')} đ</strong>
              </div>
              <div className="bill-row deposit-deduct">
                <span>Khấu trừ tiền cọc giữ chỗ (100%):</span>
                <strong>-{depositPaid.toLocaleString('vi-VN')} đ</strong>
              </div>
              <div className="bill-row grand-total">
                <span>Số tiền còn lại cần thanh toán:</span>
                <span className="pay-final-price">{remainingToPay.toLocaleString('vi-VN')} đ</span>
              </div>
            </div>

            {/* Mã VietQR động */}
            <div className="vietqr-container">
              <div className="qr-box">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=247-VIETQR-SMARTRESTAURANT-${currentTable.id}-${remainingToPay}`}
                  alt="VietQR Pay-at-table"
                  className="vietqr-img"
                />
              </div>
              <span className="qr-hint">Quét mã bằng app ngân hàng (VietQR / Napas 247)</span>
              <span className="qr-content-desc">Nội dung CK: <strong>SR {currentTable.id} SESS992</strong></span>
            </div>

            <div className="pay-btn-group">
              <button onClick={() => setShowPayModal(false)} className="btn-pay-cancel">
                Đóng
              </button>
              <button onClick={handleConfirmPay} className="btn-pay-confirm">
                <CheckCircle size={16} />
                <span>Xác Nhận Đã Thanh Toán Xong</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
