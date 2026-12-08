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

const QUEUE_GROUPS = [
  { status: 'PENDING', title: 'Chờ nấu' },
  { status: 'COOKING', title: 'Đang nấu' },
  { status: 'READY', title: 'Sẵn sàng ra món' },
];

export default function KitchenKdsPage() {
  const { orders, menu, advanceItemStatus, cancelOrderItem, toggleOutOfStock } = useRestaurant();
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

  // Hàng đợi theo từng món: lọc trạm, bỏ món đã phục vụ, sắp theo trạng thái rồi theo thời gian chờ
  const queueItems = orders
    .flatMap(ord => ord.items.map(i => ({ ...i, orderId: ord.id, tableName: ord.tableName, orderedAt: i.orderedAt || ord.createdAt })))
    .filter(i => i.status !== 'SERVED')
    .filter(i => selectedStation === 'ALL' || i.station === selectedStation)
    .sort((a, b) => new Date(a.orderedAt) - new Date(b.orderedAt));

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

      {/* 2. Hàng đợi món: chưa nấu lên trên, trong mỗi nhóm món chờ lâu nhất đứng đầu */}
      <main className="kds-queue">
        {queueItems.length === 0 ? (
          <div className="kds-empty-state">
            <UtensilsCrossed size={56} opacity={0.3} />
            <h2>Trạm bếp hiện chưa có món nào!</h2>
            <p>Khi khách hoặc nhân viên gửi đơn, món sẽ tự động vào hàng đợi theo thời gian chờ.</p>
          </div>
        ) : (
          QUEUE_GROUPS.map(group => {
            const rows = queueItems.filter(i => i.status === group.status);
            if (rows.length === 0) return null;
            return (
              <section key={group.status} className={`kds-queue-group group-${group.status.toLowerCase()}`}>
                <div className="kds-queue-head">
                  <span className="kds-queue-dot" />
                  <h2>{group.title}</h2>
                  <span className="kds-queue-count">{rows.length} món</span>
                </div>
                <div className="kds-queue-list">
                  {rows.map(item => {
                    const mins = getElapsedMinutes(item.orderedAt);
                    const level = mins >= 15 ? 'urgent' : mins >= 8 ? 'warning' : '';
                    return (
                      <div key={item.id} className={`kds-row ${level}`}>
                        <span className={`kds-row-timer ${level}`}>
                          <Clock size={14} />
                          {getElapsedSeconds(item.orderedAt)}
                        </span>
                        <span className="kds-row-qty">{item.qty}×</span>
                        <div className="kds-row-dish">
                          <span className="kds-row-name">{item.name}</span>
                          {item.note && <span className="kds-row-note">★ {item.note}</span>}
                        </div>
                        <div className="kds-row-table">
                          <strong>{item.tableName}</strong>
                          <span>#{item.orderId}</span>
                        </div>
                        <div className="kds-row-actions">
                          {item.status === 'PENDING' && (
                            <button className="btn-touch btn-touch-pending" onClick={() => advanceItemStatus(item.orderId, item.id)}>
                              <Flame size={14} /> Nấu
                            </button>
                          )}
                          {item.status === 'COOKING' && (
                            <button className="btn-touch btn-touch-cooking" onClick={() => advanceItemStatus(item.orderId, item.id)}>
                              <Check size={14} /> Xong
                            </button>
                          )}
                          {item.status === 'READY' && (
                            <button className="btn-touch btn-touch-ready" onClick={() => advanceItemStatus(item.orderId, item.id)}>
                              <CheckCircle2 size={14} /> Đã lên món
                            </button>
                          )}
                          {item.status !== 'READY' && (
                            <button className="btn-touch btn-touch-cancel" onClick={() => cancelOrderItem(item.orderId, item.id, 'Bếp hủy món (hết nguyên liệu / khách đổi ý)')}>
                              <Ban size={14} /> Hủy
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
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
