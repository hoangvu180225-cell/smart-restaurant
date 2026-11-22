import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Snowflake, 
  Wine, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Check, 
  Volume2, 
  VolumeX, 
  Ban, 
  RefreshCw,
  Bell,
  UtensilsCrossed
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export default function KitchenKdsPage() {
  const { orders, menu, advanceItemStatus, advanceAllItemsInOrder, toggleOutOfStock } = useRestaurant();
  const [selectedStation, setSelectedStation] = useState('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showStockModal, setShowStockModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Cập nhật timer đếm giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Tính số phút chờ từ lúc tạo order
  const getElapsedMinutes = (isoString) => {
    const diffMs = currentTime - new Date(isoString).getTime();
    return Math.floor(diffMs / 60000);
  };

  const getElapsedSeconds = (isoString) => {
    const diffMs = currentTime - new Date(isoString).getTime();
    const totalSecs = Math.floor(diffMs / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Lọc theo trạm
  const filteredOrders = orders.map(ord => {
    const matchingItems = selectedStation === 'ALL' 
      ? ord.items 
      : ord.items.filter(i => i.station === selectedStation);
    return { ...ord, items: matchingItems };
  }).filter(ord => ord.items.length > 0);

  // Thống kê nhanh
  const allItems = orders.flatMap(o => o.items);
  const countPending = allItems.filter(i => i.status === 'PENDING').length;
  const countCooking = allItems.filter(i => i.status === 'COOKING').length;
  const countReady = allItems.filter(i => i.status === 'READY').length;

  return (
    <div className="kds-wrapper">
      {/* 1. Header Trạm Bếp */}
      <header className="kds-header">
        <div className="kds-header-left">
          <div className="kds-brand">
            <Flame className="flame-icon" size={28} />
            <div>
              <h1 className="kds-title">KDS Trạm Bếp 1-Chạm</h1>
              <span className="kds-sub">Kitchen Display System — Realtime Sync</span>
            </div>
          </div>

          {/* Bộ lọc phân trạm */}
          <div className="kds-station-tabs">
            <button 
              className={`station-tab ${selectedStation === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedStation('ALL')}
            >
              TẤT CẢ TRẠM ({allItems.length})
            </button>
            <button 
              className={`station-tab ${selectedStation === 'Bếp Nóng' ? 'active' : ''}`}
              onClick={() => setSelectedStation('Bếp Nóng')}
            >
              <Flame size={15} /> Bếp Nóng
            </button>
            <button 
              className={`station-tab ${selectedStation === 'Bếp Lạnh' ? 'active' : ''}`}
              onClick={() => setSelectedStation('Bếp Lạnh')}
            >
              <Snowflake size={15} /> Bếp Lạnh
            </button>
            <button 
              className={`station-tab ${selectedStation === 'Quầy Bar' ? 'active' : ''}`}
              onClick={() => setSelectedStation('Quầy Bar')}
            >
              <Wine size={15} /> Quầy Bar
            </button>
          </div>
        </div>

        {/* Thống kê & Phím chức năng */}
        <div className="kds-header-right">
          <div className="kds-counters">
            <div className="counter-badge counter-pending">
              <span className="cnt-num">{countPending}</span>
              <span className="cnt-lbl">Chờ nấu</span>
            </div>
            <div className="counter-badge counter-cooking">
              <span className="cnt-num">{countCooking}</span>
              <span className="cnt-lbl">Đang nấu</span>
            </div>
            <div className="counter-badge counter-ready">
              <span className="cnt-num">{countReady}</span>
              <span className="cnt-lbl">Ra món</span>
            </div>
          </div>

          <button 
            className="btn-kds-action btn-stock-toggle"
            onClick={() => setShowStockModal(true)}
            title="Quản lý món hết hàng"
          >
            <Ban size={16} />
            <span>Báo Hết Món ({menu.filter(m => m.isOutOfStock).length})</span>
          </button>

          <button 
            className="btn-kds-icon" 
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật chuông'}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      {/* 2. Grid Vé Order */}
      <main className="kds-main-grid">
        {filteredOrders.length === 0 ? (
          <div className="kds-empty-state">
            <UtensilsCrossed size={56} opacity={0.3} />
            <h2>Trạm bếp hiện chưa có đơn nào!</h2>
            <p>Khi khách quét mã QR tại bàn và gửi đơn, vé order sẽ tự động nhảy vào đây với âm chuông thông báo.</p>
          </div>
        ) : (
          filteredOrders.map(order => {
            const elapsedMins = getElapsedMinutes(order.createdAt);
            const isUrgent = elapsedMins >= 15;
            const isWarning = elapsedMins >= 8 && elapsedMins < 15;
            const allReady = order.items.every(i => i.status === 'READY');

            return (
              <div 
                key={order.id} 
                className={`kds-ticket ${isUrgent ? 'urgent' : isWarning ? 'warning' : ''} ${allReady ? 'all-ready' : ''}`}
              >
                {/* Header vé: Bàn số & Timer */}
                <div className="ticket-header">
                  <div className="ticket-table-info">
                    <span className="ticket-table-num">{order.tableName}</span>
                    <span className="ticket-id">#{order.id} · {order.guestCount} khách</span>
                  </div>

                  <div className={`ticket-timer ${isUrgent ? 'timer-urgent' : ''}`}>
                    <Clock size={14} />
                    <span>{getElapsedSeconds(order.createdAt)}</span>
                  </div>
                </div>

                {/* Danh sách món ăn trong vé */}
                <div className="ticket-items-list">
                  {order.items.map(item => (
                    <div 
                      key={item.id} 
                      className={`ticket-item-row status-${item.status.toLowerCase()}`}
                      onClick={() => advanceItemStatus(order.id, item.id)}
                      title="Chạm để chuyển trạng thái tiếp theo"
                    >
                      <div className="item-qty-badge">
                        <span>{item.qty}x</span>
                      </div>

                      <div className="item-details">
                        <div className="item-name-line">
                          <span className="item-name">{item.name}</span>
                          <span className="item-station-tag">{item.station}</span>
                        </div>
                        {item.note && (
                          <span className="item-note">★ {item.note}</span>
                        )}
                        <span className="item-ordered-by">Người gọi: {item.orderedBy}</span>
                      </div>

                      {/* 1-Chạm Action Button */}
                      <div className="item-status-action">
                        {item.status === 'PENDING' && (
                          <button className="btn-touch btn-touch-pending">
                            <span>NẤU</span>
                          </button>
                        )}
                        {item.status === 'COOKING' && (
                          <button className="btn-touch btn-touch-cooking">
                            <span>XONG</span>
                          </button>
                        )}
                        {item.status === 'READY' && (
                          <span className="ready-badge">
                            <CheckCircle2 size={16} /> Lên bàn
                          </span>
                        )}
                        {item.status === 'SERVED' && (
                          <span className="served-badge">Đã lên</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer vé: Thao tác hàng loạt */}
                <div className="ticket-footer">
                  <button 
                    className="btn-bulk btn-bulk-cooking"
                    onClick={() => advanceAllItemsInOrder(order.id, 'COOKING')}
                  >
                    Nấu tất cả
                  </button>
                  <button 
                    className="btn-bulk btn-bulk-ready"
                    onClick={() => advanceAllItemsInOrder(order.id, 'READY')}
                  >
                    Xong tất cả
                  </button>
                </div>
              </div>
            );
          })
        )}
      </main>

      {/* 3. Modal Báo Hết Món (US17) */}
      {showStockModal && (
        <div className="kds-modal-backdrop">
          <div className="kds-modal-content">
            <div className="kds-modal-header">
              <h3>Quản Lý Tình Trạng Nguyên Liệu / Hết Món</h3>
              <button onClick={() => setShowStockModal(false)} className="btn-close-modal">✕</button>
            </div>
            <p className="kds-modal-desc">
              Khi đầu bếp chuyển sang trạng thái <strong>Hết món</strong>, toàn bộ Web App khách hàng đang xem Menu sẽ lập tức bị khóa nút thêm món.
            </p>

            <div className="stock-items-list">
              {menu.map(item => (
                <div key={item.id} className="stock-item-row">
                  <div className="stock-item-info">
                    <span className="stock-item-name">{item.name}</span>
                    <span className="stock-item-category">{item.category} · {item.station}</span>
                  </div>

                  <button 
                    className={`btn-toggle-stock ${item.isOutOfStock ? 'is-out' : 'is-available'}`}
                    onClick={() => toggleOutOfStock(item.id)}
                  >
                    {item.isOutOfStock ? 'HẾT MÓN (BẤM ĐỂ MỞ)' : 'CÒN HÀNG'}
                  </button>
                </div>
              ))}
            </div>

            <div className="kds-modal-footer">
              <button onClick={() => setShowStockModal(false)} className="btn-kds-confirm">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
