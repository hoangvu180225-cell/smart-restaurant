import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Menu as MenuIcon, Search, Bell, ReceiptText, ShoppingBasket, X, ChevronLeft,
  MoreHorizontal, Plus, Minus, Gift, User, PenLine, ArrowUpDown, Clock, Users, UtensilsCrossed
} from 'lucide-react';
import PhoneFrame from '../components/common/PhoneFrame';
import { useRestaurant } from '../context/RestaurantContext';

const TAKEAWAY = { id: 'TAKEAWAY', name: 'Mang về', area: 'Mang về', capacity: 0, status: 'AVAILABLE' };
const ITEM_STATUS = {
  PENDING: { label: 'Chờ bếp', cls: 'is-pending' },
  COOKING: { label: 'Đang nấu', cls: 'is-cooking' },
  READY: { label: 'Sẵn sàng', cls: 'is-ready' },
  SERVED: { label: 'Đã lên', cls: 'is-served' },
};
const fmt = (n) => Math.round(n).toLocaleString('vi-VN');
const minutesSince = (iso) => Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));

// Món nhân viên đang ghi (chưa báo bếp) — dữ liệu mẫu cho demo
const SEED_DRAFTS = {
  T03: [
    { menuId: 'm6', qty: 1, note: 'Chín vừa' },
    { menuId: 'm10', qty: 2, note: '' },
  ],
};

export default function StaffAppPage() {
  const { tables, orders, menu, serviceCalls, submitCartOrder, cancelOrderItem, payAtTable } = useRestaurant();
  const [params, setParams] = useSearchParams();
  const tableId = params.get('table');
  const screen = params.get('view') === 'menu' ? 'menu' : 'order';
  const table = tableId === TAKEAWAY.id ? TAKEAWAY : tables.find(t => t.id === tableId) || null;

  const [drafts, setDrafts] = useState(SEED_DRAFTS);
  const draft = table ? drafts[table.id] || [] : [];
  const setDraft = (updater) => setDrafts(prev => ({
    ...prev,
    [table.id]: typeof updater === 'function' ? updater(prev[table.id] || []) : updater,
  }));
  const addDish = (dish) => setDraft(prev => prev.some(d => d.menuId === dish.id)
    ? prev.map(d => d.menuId === dish.id ? { ...d, qty: d.qty + 1 } : d)
    : [...prev, { menuId: dish.id, qty: 1, note: '' }]);

  const go = (next) => setParams(next);
  const openTable = (t) => {
    const hasOrder = orders.some(o => o.tableId === t.id) || (drafts[t.id] || []).length > 0;
    go(hasOrder ? { table: t.id } : { table: t.id, view: 'menu' });
  };

  let content;
  let label;
  if (!table) {
    label = 'App Nhân viên · Sơ đồ bàn';
    content = (
      <FloorScreen
        tables={tables}
        orders={orders}
        pendingCalls={serviceCalls.filter(c => c.status === 'PENDING').length}
        onOpen={openTable}
      />
    );
  } else if (screen === 'menu') {
    label = 'App Nhân viên · Chọn món';
    content = (
      <MenuScreen
        table={table}
        menu={menu}
        draft={draft}
        onAdd={addDish}
        onClose={() => go(orders.some(o => o.tableId === table.id) || draft.length ? { table: table.id } : {})}
        onOpenOrder={() => go({ table: table.id })}
      />
    );
  } else {
    label = 'App Nhân viên · Đơn của bàn';
    content = (
      <OrderScreen
        table={table}
        orders={orders.filter(o => o.tableId === table.id)}
        menu={menu}
        draft={draft}
        setDraft={setDraft}
        onBack={() => go({})}
        onAddMore={() => go({ table: table.id, view: 'menu' })}
        submitCartOrder={submitCartOrder}
        cancelOrderItem={cancelOrderItem}
        payAtTable={payAtTable}
      />
    );
  }

  return <PhoneFrame screenBg="#FFFFFF" label={label}>{content}</PhoneFrame>;
}

/* ------------------------------------------------------------------ */
/* Màn 1: Sơ đồ bàn                                                    */
/* ------------------------------------------------------------------ */
function FloorScreen({ tables, orders, pendingCalls, onOpen }) {
  const areas = useMemo(() => [...new Set(tables.map(t => t.area))], [tables]);
  const [tab, setTab] = useState('ALL');
  const [area, setArea] = useState('ALL');

  const tabs = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'USED', label: 'Sử dụng' },
    { key: 'FREE', label: 'Còn trống' },
  ];
  const isUsed = (t) => t.status === 'OCCUPIED';
  const visible = tables
    .filter(t => area === 'ALL' || t.area === area)
    .filter(t => tab === 'ALL' || (tab === 'USED' ? isUsed(t) : t.status === 'AVAILABLE'));

  const tableTotal = (id) => orders.filter(o => o.tableId === id)
    .flatMap(o => o.items).reduce((s, i) => s + i.qty * i.price, 0);
  const tableMinutes = (id) => {
    const first = orders.filter(o => o.tableId === id)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
    return first ? minutesSince(first.createdAt) : null;
  };

  return (
    <div className="kv-app">
      <header className="kv-topbar">
        <button className="kv-icon-btn" title="Menu"><MenuIcon size={22} /></button>
        <div className="kv-brand">
          <span className="kv-brand-mark">S</span>
          <span className="kv-brand-name">SmartRestaurant</span>
        </div>
        <div className="kv-top-actions">
          <button className="kv-icon-btn" title="Tìm bàn"><Search size={21} /></button>
          <button className="kv-icon-btn kv-has-badge" title="Chuông gọi phục vụ">
            <Bell size={21} />
            {pendingCalls > 0 && <span className="kv-badge">{pendingCalls}</span>}
          </button>
          <button className="kv-icon-btn" title="Đơn hàng"><ReceiptText size={21} /></button>
        </div>
      </header>

      <nav className="kv-tabs">
        {tabs.map(t => (
          <button key={t.key} className={`kv-tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="kv-body">
        <div className="kv-chips">
          <button className={`kv-chip ${area === 'ALL' ? 'active' : ''}`} onClick={() => setArea('ALL')}>Tất cả khu</button>
          {areas.map(a => (
            <button key={a} className={`kv-chip ${area === a ? 'active' : ''}`} onClick={() => setArea(a)}>{a}</button>
          ))}
        </div>

        <div className="kv-table-grid">
          {tab !== 'USED' && area === 'ALL' && (
            <button className="kv-table-card takeaway" onClick={() => onOpen(TAKEAWAY)}>
              <span className="kv-table-name"><ShoppingBasket size={20} /> Mang về</span>
            </button>
          )}
          {visible.map(t => {
            const total = tableTotal(t.id);
            const mins = tableMinutes(t.id);
            return (
              <button key={t.id} className={`kv-table-card st-${t.status.toLowerCase()}`} onClick={() => onOpen(t)}>
                <span className="kv-table-name">{t.name}</span>
                <span className="kv-table-foot">
                  {t.status === 'OCCUPIED' && (
                    <>
                      <strong>{fmt(total)}</strong>
                      <span><Clock size={12} /> {mins ? `${mins} phút` : 'Vừa mở'} · <Users size={12} /> {t.guests || '-'}</span>
                    </>
                  )}
                  {t.status === 'RESERVED' && <span className="kv-tag reserved">Đặt trước {t.reserveTime}</span>}
                  {t.status === 'DIRTY' && <span className="kv-tag dirty">Chờ dọn bàn</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Màn 2: Chọn món                                                     */
/* ------------------------------------------------------------------ */
function MenuScreen({ table, menu, draft, onAdd, onClose, onOpenOrder }) {
  const categories = useMemo(() => [...new Set(menu.map(m => m.category))], [menu]);
  const [cat, setCat] = useState('ALL');
  const draftCount = draft.reduce((s, d) => s + d.qty, 0);
  const qtyOf = (id) => draft.find(d => d.menuId === id)?.qty || 0;
  const list = menu.filter(m => cat === 'ALL' || m.category === cat);

  return (
    <div className="kv-app">
      <header className="kv-topbar">
        <button className="kv-icon-btn" onClick={onClose} title="Đóng"><X size={24} /></button>
        <h1 className="kv-title">{table.name}</h1>
        <div className="kv-top-actions">
          <button className="kv-round-btn" title="Tìm món"><Search size={20} /></button>
          <button className="kv-round-btn kv-has-badge" onClick={onOpenOrder} title="Xem đơn">
            <ReceiptText size={20} />
            {draftCount > 0 && <span className="kv-badge">{draftCount}</span>}
          </button>
        </div>
      </header>

      <div className="kv-pills">
        <button className={`kv-pill ${cat === 'ALL' ? 'active' : ''}`} onClick={() => setCat('ALL')}>Tất cả</button>
        {categories.map(c => (
          <button key={c} className={`kv-pill ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div className="kv-menu-list">
        {list.map(dish => {
          const q = qtyOf(dish.id);
          return (
            <div key={dish.id} className={`kv-menu-row ${dish.isOutOfStock ? 'out' : ''}`}>
              <img src={dish.image} alt={dish.name} className="kv-menu-thumb" />
              <div className="kv-menu-info">
                <span className="kv-menu-name">{dish.name}</span>
                <span className="kv-menu-price">{dish.isOutOfStock ? 'Tạm hết món' : fmt(dish.price)}</span>
              </div>
              <button className={`kv-add-btn ${q ? 'has-qty' : ''}`} disabled={dish.isOutOfStock} onClick={() => onAdd(dish)} title="Thêm món">
                {q ? q : <Plus size={20} />}
              </button>
            </div>
          );
        })}
      </div>

      {draftCount > 0 && (
        <button className="kv-bottom-cta" onClick={onOpenOrder}>
          Xem đơn · {draftCount} món mới
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Màn 3: Đơn của bàn                                                  */
/* ------------------------------------------------------------------ */
function OrderScreen({ table, orders, menu, draft, setDraft, onBack, onAddMore, submitCartOrder, cancelOrderItem, payAtTable }) {
  const [toast, setToast] = useState('');
  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const sent = orders.flatMap(o => o.items.map(i => ({ ...i, orderId: o.id })));
  const drafted = draft.map(d => ({ ...d, dish: menu.find(m => m.id === d.menuId) })).filter(d => d.dish);
  const count = sent.reduce((s, i) => s + i.qty, 0) + drafted.reduce((s, d) => s + d.qty, 0);
  const total = sent.reduce((s, i) => s + i.qty * i.price, 0) + drafted.reduce((s, d) => s + d.qty * d.dish.price, 0);

  const changeQty = (menuId, delta) => setDraft(prev => prev
    .map(d => d.menuId === menuId ? { ...d, qty: d.qty + delta } : d)
    .filter(d => d.qty > 0));

  const notifyKitchen = () => {
    if (drafted.length === 0) { flash('Không có món mới để báo bếp'); return; }
    if (table.id === TAKEAWAY.id) { setDraft([]); flash(`Đã báo bếp ${drafted.length} món mang về`); return; }
    const res = submitCartOrder(table.id, drafted.map(d => ({
      id: d.menuId, name: d.dish.name, qty: d.qty, price: d.dish.price,
      station: d.dish.station, orderedBy: 'NV Minh', note: d.note,
    })), table.hostOtp || '0000');
    if (res.success) { setDraft([]); flash(`Đã báo bếp ${drafted.length} món`); } else flash(res.message);
  };

  const pay = () => {
    if (table.id !== TAKEAWAY.id && sent.length > 0) payAtTable(table.id, total, table.depositPaid || 0);
    setDraft([]);
    onBack();
  };

  return (
    <div className="kv-app kv-order">
      <header className="kv-topbar centered">
        <button className="kv-icon-btn" onClick={onBack} title="Quay lại"><ChevronLeft size={26} /></button>
        <h1 className="kv-title">{table.name}</h1>
        <button className="kv-icon-btn" title="Thêm thao tác"><MoreHorizontal size={22} /></button>
      </header>

      <div className="kv-action-chips">
        <button className="kv-achip icon"><ArrowUpDown size={16} /></button>
        <button className="kv-achip promo"><Gift size={16} /> Khuyến mại</button>
        <button className="kv-achip"><User size={16} /> {table.guests ? `${table.guests} khách` : 'Khách lẻ'}</button>
        <button className="kv-achip"><PenLine size={16} /> Ghi chú</button>
      </div>

      {toast && <div className="kv-toast">{toast}</div>}

      <div className="kv-order-list">
        {drafted.map(d => (
          <div key={`d-${d.menuId}`} className="kv-order-row">
            <img src={d.dish.image} alt="" className="kv-order-thumb" />
            <div className="kv-order-info">
              <span className="kv-order-name">{d.dish.name} <em className="kv-new-tag">Mới</em></span>
              {d.note && <span className="kv-order-note">{d.note}</span>}
              <strong className="kv-order-price">{fmt(d.dish.price)}</strong>
            </div>
            <div className="kv-order-side">
              <MoreHorizontal size={18} className="kv-more" />
              <div className="kv-stepper">
                <button onClick={() => changeQty(d.menuId, -1)}><Minus size={16} /></button>
                <span>{d.qty}</span>
                <button onClick={() => changeQty(d.menuId, 1)}><Plus size={16} /></button>
              </div>
            </div>
          </div>
        ))}

        {sent.map(i => {
          const st = ITEM_STATUS[i.status] || ITEM_STATUS.PENDING;
          return (
            <div key={i.id} className="kv-order-row sent">
              <div className="kv-order-thumb placeholder"><UtensilsCrossed size={18} /></div>
              <div className="kv-order-info">
                <span className="kv-order-name">{i.name}</span>
                {i.note && <span className="kv-order-note">{i.note}</span>}
                <strong className="kv-order-price">{fmt(i.price)}</strong>
              </div>
              <div className="kv-order-side">
                <span className={`kv-status ${st.cls}`}>{st.label}</span>
                <span className="kv-sent-qty">SL: {i.qty}</span>
                {i.status === 'PENDING' && (
                  <button className="kv-cancel" onClick={() => cancelOrderItem(i.orderId, i.id, 'Nhân viên hủy theo yêu cầu khách')}>Hủy món</button>
                )}
              </div>
            </div>
          );
        })}

        {drafted.length === 0 && sent.length === 0 && (
          <p className="kv-empty">Bàn chưa có món. Bấm + để chọn món.</p>
        )}
      </div>

      <button className="kv-fab" onClick={onAddMore} title="Thêm món"><Plus size={28} /></button>

      <footer className="kv-order-footer">
        <div className="kv-total-row">
          <span>Tổng tiền <em>{count}</em></span>
          <strong>{fmt(total)}</strong>
        </div>
        <div className="kv-footer-btns">
          <button className="kv-btn-outline small" onClick={() => flash('Đã in phiếu tạm tính')}>
            <ReceiptText size={18} />
            <span>Tạm tính</span>
          </button>
          <button className="kv-btn-outline" onClick={notifyKitchen}>Thông báo</button>
          <button className="kv-btn-solid" onClick={pay}>Thanh toán</button>
        </div>
      </footer>
    </div>
  );
}
