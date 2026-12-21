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
  Users,
  ArrowLeft,
  ChefHat,
  ChevronLeft,
  UtensilsCrossed
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { resolveMergedTableTarget } from '../context/floorLayout';
import { useSearchParams, useParams } from 'react-router-dom';
import { setTableToken } from '../services/apiClient';
import PhoneFrame from '../components/common/PhoneFrame';

export default function ScanToOrderPage() {
  const { 
    tables, 
    floor,
    menu, 
    orders, 
    activeTableId, 
    submitCartOrder, 
    cancelOrderItem, 
    callService, 
    payAtTable 
  } = useRestaurant();

  const { tableId: paramTableId } = useParams();
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get('token');

  const resolvedTable = useMemo(() => {
    const mergedTarget = resolveMergedTableTarget(floor, tables, paramTableId, tokenParam);
    if (mergedTarget) return mergedTarget;
    return tables.find(t => t.id === activeTableId) || tables[2] || tables[0];
  }, [tables, floor, paramTableId, tokenParam, activeTableId]);

  const currentTable = resolvedTable;
  React.useEffect(() => {
    if (currentTable?.qrToken) setTableToken(currentTable.qrToken);
  }, [currentTable?.qrToken]);

  // State
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([
    { id: 'm1', name: 'Khởi Set Menu (Cá chẽm sốt khế)', price: 790000, qty: 1, orderedBy: 'Hoàng (Host)', note: '' }
  ]);
  const [view, setView] = useState(['cart', 'bill', 'pay'].includes(searchParams.get('view')) ? searchParams.get('view') : 'menu');
  const currentUser = 'Khách tại bàn';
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
  const [paidAmount, setPaidAmount] = useState(0);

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
    setPaidAmount(remainingToPay);
    payAtTable(currentTable.id, grandTotal, depositPaid);
    setView('paid');
  };

  const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
  const dishOf = (menuId) => menu.find(m => m.id === menuId);
  const qtyInCart = (id) => cart.filter(i => i.id === id).reduce((s, i) => s + i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const STATUS_ORDER = { READY: 0, COOKING: 1, PENDING: 2, SERVED: 3 };
  const sortedOrderedItems = [...allOrderedItems].sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));
  const orderedQty = allOrderedItems.reduce((s, i) => s + i.qty, 0);
  const quickAdd = (dish) => {
    if (dish.isOutOfStock) return;
    setCart(prev => {
      const idx = prev.findIndex(i => i.id === dish.id && !i.note);
      if (idx > -1) return prev.map((i, k) => k === idx ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, qty: 1, orderedBy: currentUser, note: '', station: dish.station }];
    });
  };
  // Bớt 1 phần: ưu tiên dòng không ghi chú, sau đó tới dòng thêm gần nhất
  const quickRemove = (dish) => {
    setCart(prev => {
      let idx = prev.findIndex(i => i.id === dish.id && !i.note);
      if (idx < 0) idx = prev.map(i => i.id).lastIndexOf(dish.id);
      if (idx < 0) return prev;
      return prev[idx].qty > 1
        ? prev.map((i, k) => k === idx ? { ...i, qty: i.qty - 1 } : i)
        : prev.filter((_, k) => k !== idx);
    });
  };
  const STATUS = {
    PENDING: { label: 'Chờ bếp', cls: 'is-pending' },
    COOKING: { label: 'Đang nấu', cls: 'is-cooking' },
    READY: { label: 'Sẵn sàng', cls: 'is-ready' },
    SERVED: { label: 'Đã lên', cls: 'is-served' },
  };
  const billCode = `${currentTable.id}-0392`;
  const billTime = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
  const billLines = Object.values(allOrderedItems.reduce((acc, i) => {
    const key = `${i.menuId || i.name}-${i.price}`;
    acc[key] = acc[key] ? { ...acc[key], qty: acc[key].qty + i.qty } : { key, name: i.name, price: i.price, qty: i.qty };
    return acc;
  }, {}));
  const notices = (
    <>
      {bellSentNotice && <div className="kv-toast">Đã gọi nhân viên, vui lòng chờ giây lát.</div>}
    </>
  );

  return (
    <PhoneFrame screenBg="#FFFFFF" label={{ menu: 'Web App khách · Thực đơn tại bàn', cart: 'Web App khách · Giỏ hàng & gửi bếp', bill: 'Web App khách · Hóa đơn', pay: 'Web App khách · QR thanh toán', paid: 'Web App khách · Thanh toán thành công' }[view]}>
    <div className="order-app-container qr-kv">
      {/* 1. Thực đơn — cùng bố cục màn Chọn món của nhân viên */}
      {view === 'menu' && (
        <div className="kv-app">
          <header className="kv-topbar">
            <div className="kv-title-stack">
              <h1 className="kv-title">{currentTable.name}</h1>
              <span>{currentTable.area}</span>
            </div>
            <button className="kv-call-btn" onClick={() => setShowBellModal(true)} title="Gọi nhân viên">
              <BellRing size={17} />
              <span>Gọi nhân viên</span>
            </button>
          </header>

          {notices}

          <div className="kv-pills">
            {categories.map(cat => (
              <button key={cat} className={`kv-pill ${selectedCategory === cat ? 'active' : ''}`} onClick={() => setSelectedCategory(cat)}>
                {cat === 'ALL' ? 'Tất cả' : cat}
              </button>
            ))}
          </div>

          <div className="kv-menu-list">
            {filteredMenu.map(dish => {
              const q = qtyInCart(dish.id);
              return (
                <div key={dish.id} className={`kv-menu-row ${dish.isOutOfStock ? 'out' : ''}`}>
                  <img src={dish.image} alt={dish.name} className="kv-menu-thumb" onClick={() => handleOpenAddModal(dish)} />
                  <div className="kv-menu-info" onClick={() => handleOpenAddModal(dish)}>
                    <span className="kv-menu-name">{dish.name}</span>
                    {dish.tag && !dish.isOutOfStock && <span className="kv-menu-tag">{dish.tag}</span>}
                    <span className="kv-menu-price">{dish.isOutOfStock ? 'Tạm hết món' : fmt(dish.price)}</span>
                  </div>
                  <div className={`kv-stepper kv-menu-stepper ${q ? 'has-qty' : ''}`}>
                    <button onClick={() => quickRemove(dish)} disabled={!q} aria-label={`Bớt ${dish.name}`}><Minus size={16} /></button>
                    <span>{q}</span>
                    <button onClick={() => quickAdd(dish)} disabled={dish.isOutOfStock} aria-label={`Thêm ${dish.name}`}><Plus size={16} /></button>
                  </div>
                </div>
              );
            })}
          </div>

          {(cartCount > 0 || allOrderedItems.length > 0) && (
            <button className="kv-bottom-cta" onClick={() => setView('cart')}>
              {cartCount > 0 ? `Xem giỏ hàng · ${cartCount} món mới · ${fmt(cartSubtotal)}` : `Xem món đã gọi · ${orderedQty} món`}
            </button>
          )}
        </div>
      )}

      {/* 2. Giỏ hàng — dựa trên màn Đơn của bàn của nhân viên */}
      {view === 'cart' && (
        <div className="kv-app kv-order">
          <header className="kv-topbar centered">
            <button className="kv-icon-btn" onClick={() => setView('menu')} title="Quay lại thực đơn"><ChevronLeft size={26} /></button>
            <h1 className="kv-title">Giỏ hàng · {currentTable.name}</h1>
            <span className="kv-icon-btn" aria-hidden="true" />
          </header>

          <div className="kv-action-chips">
            {depositPaid > 0 && <span className="kv-achip promo"><CreditCard size={16} /> Đã cọc {fmt(depositPaid)}</span>}
            <span className="kv-achip"><Users size={16} /> {currentTable.area}</span>
          </div>

          {notices}

          <div className="kv-order-list">
            <div className="kv-section-head">
              <span>Món chờ gửi bếp</span>
              <em>{cartCount} món</em>
            </div>
            {cart.length === 0 && <p className="kv-empty small">Chưa có món mới. Bấm + để chọn thêm.</p>}
            {cart.map((item, idx) => {
              const dish = dishOf(item.id);
              return (
                <div key={`c-${idx}`} className="kv-order-row">
                  {dish ? <img src={dish.image} alt="" className="kv-order-thumb" /> : <div className="kv-order-thumb placeholder"><UtensilsCrossed size={18} /></div>}
                  <div className="kv-order-info">
                    <span className="kv-order-name">{item.name} <em className="kv-new-tag">Mới</em></span>
                    {item.note && <span className="kv-order-note">{item.note}</span>}
                    <strong className="kv-order-price">{fmt(item.price)}</strong>
                  </div>
                  <div className="kv-order-side">
                    <button className="kv-cancel" onClick={() => updateCartQty(idx, -item.qty)}>Xóa</button>
                    <div className="kv-stepper">
                      <button onClick={() => updateCartQty(idx, -1)}><Minus size={16} /></button>
                      <span>{item.qty}</span>
                      <button onClick={() => updateCartQty(idx, 1)}><Plus size={16} /></button>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="kv-section-head">
              <span>Món đã gọi</span>
              <em>{orderedQty} món</em>
            </div>
            {allOrderedItems.length === 0 && <p className="kv-empty small">Chưa gửi món nào vào bếp.</p>}
            {sortedOrderedItems.map(item => {
              const st = STATUS[item.status];
              const dish = dishOf(item.menuId);
              return (
                <div key={item.id} className="kv-order-row sent">
                  {dish ? <img src={dish.image} alt="" className="kv-order-thumb" /> : <div className="kv-order-thumb placeholder"><UtensilsCrossed size={18} /></div>}
                  <div className="kv-order-info">
                    <span className="kv-order-name">{item.name}</span>
                    {item.note && <span className="kv-order-note">{item.note}</span>}
                    <strong className="kv-order-price">{fmt(item.price)}</strong>
                  </div>
                  <div className="kv-order-side">
                    {item.status !== 'SERVED' && st && <span className={`kv-status ${st.cls}`}>{st.label}</span>}
                    <span className="kv-sent-qty">SL: {item.qty}</span>
                    {item.status === 'PENDING' && (
                      <button className="kv-cancel" onClick={() => cancelOrderItem(item.orderId, item.id, 'Khách tự hủy trên App')}>Hủy món</button>
                    )}
                    {item.status === 'COOKING' && (
                      <button className="kv-cancel muted" onClick={() => { setBellType('Yêu cầu hủy món đang nấu'); setBellNote(item.name); setShowBellModal(true); }}>Nhờ NV hủy</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button className="kv-fab" onClick={() => setView('menu')} title="Thêm món"><Plus size={28} /></button>

          <footer className="kv-order-footer">
            <div className="kv-total-row">
              <span>Còn phải trả <em>{allOrderedItems.reduce((s, i) => s + i.qty, 0)} món</em></span>
              <strong>{fmt(remainingToPay)}</strong>
            </div>
            <div className="kv-footer-btns">
              <button className="kv-btn-outline small" onClick={() => setShowBellModal(true)}>
                <BellRing size={18} />
                <span>Gọi NV</span>
              </button>
              <button className="kv-btn-outline" disabled={cart.length === 0} onClick={() => setShowOtpModal(true)}>
                Gửi bếp{cartCount > 0 ? ` (${cartCount})` : ''}
              </button>
              <button className="kv-btn-solid" disabled={allOrderedItems.length === 0} onClick={() => setView('bill')}>Thanh toán</button>
            </div>
          </footer>
        </div>
      )}

      {/* 3. Hóa đơn tạm tính của bàn */}
      {view === 'bill' && (
        <div className="kv-app kv-order">
          <header className="kv-topbar centered">
            <button className="kv-icon-btn" onClick={() => setView('cart')} title="Quay lại giỏ hàng"><ChevronLeft size={26} /></button>
            <h1 className="kv-title">Hóa đơn · {currentTable.name}</h1>
            <span className="kv-icon-btn" aria-hidden="true" />
          </header>

          <div className="qr-bill-body">
            <div className="qr-receipt">
              <div className="qr-receipt-head">
                <span className="kv-brand-mark">S</span>
                <strong>SmartRestaurant</strong>
                <span>{currentTable.area} · {currentTable.name}</span>
                <span>Mã HĐ {billCode} · {billTime}</span>
              </div>

              <div className="qr-receipt-cols">
                <span>Món</span><span>SL</span><span>Thành tiền</span>
              </div>
              {billLines.map(line => (
                <div key={line.key} className="qr-receipt-line">
                  <div className="qr-receipt-dish">
                    <span>{line.name}</span>
                    <em>{fmt(line.price)}</em>
                  </div>
                  <span className="qr-receipt-qty">{line.qty}</span>
                  <strong>{fmt(line.price * line.qty)}</strong>
                </div>
              ))}
              {billLines.length === 0 && <p className="kv-empty small">Bàn chưa có món nào trong hóa đơn.</p>}

              <div className="qr-receipt-sum">
                <div><span>Tổng tiền món ({orderedQty} món)</span><strong>{fmt(orderedSubtotal)}</strong></div>
                {depositPaid > 0 && <div className="deduct"><span>Trừ tiền cọc giữ chỗ</span><strong>-{fmt(depositPaid)}</strong></div>}
                <div className="grand"><span>Cần thanh toán</span><strong>{fmt(remainingToPay)} đ</strong></div>
              </div>
            </div>

            {cartCount > 0 && (
              <p className="qr-bill-note">{cartCount} món trong giỏ chưa gửi bếp nên chưa tính vào hóa đơn.</p>
            )}
          </div>

          <footer className="kv-order-footer">
            <div className="kv-total-row">
              <span>Cần thanh toán</span>
              <strong>{fmt(remainingToPay)}</strong>
            </div>
            <div className="qr-footer-btns">
              <button className="kv-btn-outline" onClick={() => { setBellType('Yêu cầu thanh toán tiền mặt / thẻ'); setBellNote(''); setShowBellModal(true); }}>
                Tiền mặt / Thẻ
              </button>
              <button className="kv-btn-solid" disabled={remainingToPay <= 0 && orderedSubtotal <= 0} onClick={() => setView('pay')}>
                <QrCode size={18} /> Thanh toán QR
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* 4. QR chuyển khoản (VietQR động) */}
      {view === 'pay' && (
        <div className="kv-app kv-order">
          <header className="kv-topbar centered">
            <button className="kv-icon-btn" onClick={() => setView('bill')} title="Quay lại hóa đơn"><ChevronLeft size={26} /></button>
            <h1 className="kv-title">Thanh toán QR</h1>
            <span className="kv-icon-btn" aria-hidden="true" />
          </header>

          <div className="qr-pay-body">
            <div className="qr-pay-amount">
              <span>Số tiền cần chuyển</span>
              <strong>{fmt(remainingToPay)} đ</strong>
              <em>{currentTable.name} · Mã HĐ {billCode}</em>
            </div>

            <div className="qr-pay-card">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=VIETQR-SMARTRESTAURANT-${billCode}-${remainingToPay}`}
                alt="Mã VietQR thanh toán"
                className="qr-pay-img"
              />
              <span className="qr-pay-scan"><QrCode size={14} /> Mở app ngân hàng và quét mã VietQR</span>
              <span className="qr-pay-timer"><Clock size={13} /> Mã có hiệu lực trong 14:59</span>
            </div>

            <div className="qr-pay-info">
              <div><span>Ngân hàng</span><strong>Vietcombank (demo)</strong></div>
              <div><span>Chủ tài khoản</span><strong>CONG TY SMARTRESTAURANT</strong></div>
              <div><span>Số tài khoản</span><strong>0000 1234 5678</strong></div>
              <div><span>Nội dung CK</span><strong>SR {billCode}</strong></div>
            </div>
          </div>

          <footer className="kv-order-footer">
            <button className="kv-btn-solid full" onClick={handleConfirmPay}>
              <CheckCircle size={18} /> Tôi đã chuyển khoản
            </button>
          </footer>
        </div>
      )}

      {/* 5. Thanh toán thành công */}
      {view === 'paid' && (
        <div className="kv-app qr-paid">
          <div className="qr-paid-icon"><CheckCircle size={44} /></div>
          <h2>Thanh toán thành công</h2>
          <p>Đã nhận {fmt(paidAmount)} đ cho {currentTable.name}. Cảm ơn quý khách đã dùng bữa tại SmartRestaurant!</p>
          <div className="qr-receipt-sum compact">
            <div><span>Mã hóa đơn</span><strong>{billCode}</strong></div>
            <div><span>Thời gian</span><strong>{billTime}</strong></div>
          </div>
          <button className="kv-btn-outline full" onClick={() => setView('menu')}>Về thực đơn</button>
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
                'Yêu cầu kiểm tra tiến độ món',
                'Yêu cầu hủy món đang nấu'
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

    </div>
    </PhoneFrame>
  );
}
