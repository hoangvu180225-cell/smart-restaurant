import React, { useState, useEffect } from 'react';
import { CheckCircle, Sparkles, X, AlertCircle, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useRestaurant } from '../context/RestaurantContext';
import { areasOf, seatsOf } from '../context/floorLayout';

const MOCK_DEPOSIT_QR_PAYLOAD = '00020101021238570010A000000727012700069704220113SMARTRESTAU010208QRIBFTTA530370454065000005802VN62190515COC_SMARTRESTAU6304MOCK';

const localISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const LUNCH = ['11:00', '11:30', '12:00', '12:30', '13:00'];
const DINNER = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];

const emptyForm = () => ({ name: '', phone: '', email: '', date: localISO(), time: '19:00', guests: 2, note: '' });

export default function ReservationSection({ table, onSelectTable, onClearTable, preselectedMenu }) {
  const { addReservation, websiteConfig, floor } = useRestaurant();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);
  const [depositMockPaid, setDepositMockPaid] = useState(false);
  const allowBooking = websiteConfig?.allowOnlineBooking !== false;
  const allowPickTable = Boolean(websiteConfig?.allowPickTableOnMap);
  const floorAreas = areasOf(floor);
  const areaNameOf = (key) => floorAreas.find(a => a.key === key)?.name || key;

  useEffect(() => {
    if (preselectedMenu) setForm(f => ({ ...f, note: f.note.includes(preselectedMenu) ? f.note : `Chọn trước: ${preselectedMenu}${f.note ? ' · ' + f.note : ''}` }));
  }, [preselectedMenu]);

  useEffect(() => {
    if (!table) return;
    setForm(f => ({ ...f, guests: Math.min(Math.max(f.guests, 1), table.capacity) }));
  }, [table]);

  const set = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: name === 'guests' ? Number(value) : value }));
    setError('');
  };

  const guests = Number(form.guests) || 1;
  const minDepositGuests = Number(websiteConfig?.depositMinGuests) || 6;
  const depositValue = Number(websiteConfig?.depositAmount ?? 500000);
  const needDeposit = (websiteConfig?.requireDepositForVipAndGroup !== false) && (table?.area === 'Phòng VIP Royal' || guests >= minDepositGuests);
  const overCapacity = table && guests > table.capacity;
  const pastTime = form.date === localISO() && form.time < new Date().toTimeString().slice(0, 5);

  const handleSubmit = (e) => {
    e.preventDefault();
    const phone = form.phone.replace(/\s/g, '');
    if (form.name.trim().length < 2) return setError('Vui lòng nhập tên người đặt.');
    if (!/^0\d{9}$/.test(phone)) return setError('Số điện thoại cần đủ 10 số, bắt đầu bằng 0.');
    if (form.date < localISO()) return setError('Ngày đặt không được ở quá khứ.');
    if (pastTime) return setError('Khung giờ này đã qua, vui lòng chọn giờ muộn hơn.');
    if (overCapacity) return setError(`${table.name} chỉ phục vụ tối đa ${table.capacity} khách.`);
    const res = addReservation({
      name: form.name.trim(), phone, email: form.email.trim(), date: form.date, time: form.time,
      guests, area: table?.area || '', tableName: '', preferredTable: table?.name || '', note: form.note.trim(), source: 'WEBSITE',
      deposit: needDeposit ? depositValue : 0,
    });
    setBooked(res);
  };

  const reset = () => {
    setBooked(null);
    setDepositMockPaid(false);
    setForm(emptyForm());
    onClearTable?.();
  };

  return (
    <section className="reservation-ticket-section" id="dat-ban">
      <div className="reservation-container">
        <div className="reservation-header">
          <h2 className="ticket-title">ĐẶT BÀN TẠI ĐÂY</h2>
          <p className="ticket-subtitle">Yêu cầu được gửi thẳng tới quản lý ca và xác nhận qua điện thoại trong 15 phút</p>
        </div>

        <div className="reservation-form-container">
          <div className="form-header-line">
            <span className="form-legend">THÔNG TIN YÊU CẦU</span>
          </div>

          {websiteConfig?.announcementBanner && (
            <div style={{ margin: '0 0 14px', padding: '10px 14px', borderRadius: 10, background: '#fef3c7', color: '#92400e', fontSize: 13.5, fontWeight: 600 }}>
              {websiteConfig.announcementBanner}
            </div>
          )}

          {!allowBooking ? (
            <div className="booking-success-box">
              <h3 className="success-title">Đặt bàn trực tuyến đang tạm đóng</h3>
              <p className="success-subtitle">Quý khách vui lòng liên hệ Hotline <strong>1900 888 999</strong> hoặc nhắn tin trực tiếp để được lễ tân hỗ trợ xếp bàn.</p>
            </div>
          ) : booked ? (
            <div className="booking-success-box">
              <div className="success-icon-wrap">
                <CheckCircle size={48} color="#A38348" />
              </div>
              <h3 className="success-title">Đã gửi yêu cầu đặt bàn!</h3>
              <p className="success-subtitle">
                Cảm ơn quý khách <strong>{booked.name}</strong>. Yêu cầu đang ở trạng thái <strong>chờ xác nhận</strong>.
              </p>

              <div className="voucher-card">
                <div className="voucher-row"><span className="v-label">Mã đặt chỗ:</span><span className="v-code">{booked.code}</span></div>
                <div className="voucher-row"><span className="v-label">Khu vực:</span><span className="v-val">{booked.area || 'Nhà hàng sắp xếp'}{booked.preferredTable ? ` · mong muốn ${booked.preferredTable}` : ''}</span></div>
                <div className="voucher-row"><span className="v-label">Thời gian:</span><span className="v-val">{booked.time} · {new Date(booked.date).toLocaleDateString('vi-VN')}</span></div>
                <div className="voucher-row"><span className="v-label">Số khách:</span><span className="v-val">{booked.guests} người</span></div>
                <div className="voucher-row">
                  <span className="v-label">Đặt cọc:</span>
                  <span className="v-val highlight">{booked.deposit ? `${booked.deposit.toLocaleString('vi-VN')}đ (chuyển khoản giữ chỗ)` : 'Không cần đặt cọc'}</span>
                </div>
                {booked.note && <div className="voucher-row"><span className="v-label">Ghi chú:</span><span className="v-val">{booked.note}</span></div>}
              </div>

              {booked.deposit > 0 && (
                <div style={{ margin: '14px auto', padding: 16, maxWidth: 360, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, textAlign: 'center' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, marginBottom: 8, color: '#0f172a' }}>
                    <QrCode size={16} color="#A38348" />
                    <span>Quét VietQR để cọc giữ bàn</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0 10px' }}>
                    <QRCodeSVG value={MOCK_DEPOSIT_QR_PAYLOAD} size={156} level="M" includeMargin />
                  </div>
                  <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.5 }}>
                    <div><strong>MB Bank</strong> · STK: <strong>0901 000 001</strong></div>
                    <div>Chủ TK: <strong>SMARTRESTAURANT</strong></div>
                    <div>Số tiền: <strong style={{ color: '#b45309' }}>{booked.deposit.toLocaleString('vi-VN')}đ</strong></div>
                    <div>Nội dung CK: <strong>COC {booked.code}</strong></div>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    {depositMockPaid ? (
                      <span style={{ display: 'inline-block', padding: '5px 12px', borderRadius: 999, background: '#dcfce7', color: '#15803d', fontSize: 12, fontWeight: 600 }}>
                        ✓ Đã ghi nhận chuyển khoản cọc (mô phỏng)
                      </span>
                    ) : (
                      <button type="button" className="btn-new-booking" style={{ marginTop: 0, padding: '7px 14px', fontSize: 12.5 }} onClick={() => setDepositMockPaid(true)}>
                        Xác nhận đã chuyển khoản cọc
                      </button>
                    )}
                  </div>
                </div>
              )}

              <p className="success-note">
                Quản lý ca sẽ gọi lại số <strong>{booked.phone}</strong> để xác nhận và xếp bàn. Vui lòng giữ mã đặt chỗ khi đến nhà hàng.
              </p>

              <button onClick={reset} className="btn-new-booking">Tạo yêu cầu đặt bàn khác</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="reservation-form-body" noValidate>
              <div className="fields-grid">
                <div className="form-field-group">
                  <label className="field-label" htmlFor="rs-name">Tên người đặt (*)</label>
                  <input id="rs-name" name="name" value={form.name} onChange={set} placeholder="Nguyễn Văn A" className="field-input" />
                </div>

                <div className="form-field-group">
                  <label className="field-label" htmlFor="rs-phone">Số điện thoại (*)</label>
                  <input id="rs-phone" type="tel" name="phone" value={form.phone} onChange={set} placeholder="0912 345 678" className="field-input" />
                </div>

                <div className="form-field-group">
                  <label className="field-label" htmlFor="rs-email">Email (không bắt buộc)</label>
                  <input id="rs-email" type="email" name="email" value={form.email} onChange={set} placeholder="ban@email.com" className="field-input" />
                </div>

                <div className="form-field-group">
                  <label className="field-label" htmlFor="rs-date">Ngày (*)</label>
                  <input id="rs-date" type="date" name="date" min={localISO()} value={form.date} onChange={set} className="field-input" />
                </div>

                <div className="form-field-group">
                  <label className="field-label" htmlFor="rs-time">Giờ (*)</label>
                  <select id="rs-time" name="time" value={form.time} onChange={set} className="field-input select">
                    <optgroup label="Buổi trưa">{LUNCH.map(t => <option key={t} value={t}>{t}</option>)}</optgroup>
                    <optgroup label="Buổi tối">{DINNER.map(t => <option key={t} value={t}>{t}{t === '19:00' ? ' (cao điểm)' : ''}</option>)}</optgroup>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="field-label" htmlFor="rs-guests">Số khách (*)</label>
                  <input
                    id="rs-guests"
                    type="number"
                    min={1}
                    max={100}
                    name="guests"
                    value={form.guests}
                    onChange={set}
                    placeholder="Nhập số khách"
                    className="field-input"
                  />
                </div>

                {allowPickTable && (
                  <div className="form-field-group full-width">
                    <label className="field-label" htmlFor="rs-table-select">Chọn chỗ ngồi / bàn mong muốn (không bắt buộc)</label>
                    <select
                      id="rs-table-select"
                      className="field-input select"
                      value={table?.id || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return onClearTable?.();
                        const ft = (floor?.tables || []).find(t => t.id === val);
                        if (ft) onSelectTable?.({ id: ft.id, name: ft.name, area: areaNameOf(ft.area), capacity: seatsOf(ft) });
                      }}
                    >
                      <option value="">-- Chọn bàn (tùy chọn) --</option>
                      {floorAreas.map(a => (
                        <optgroup key={a.key} label={a.name}>
                          {(floor?.tables || []).filter(t => t.area === a.key).map(ft => (
                            <option key={ft.id} value={ft.id}>{ft.name} ({seatsOf(ft)} chỗ)</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <div className="rs-table-line">
                      {table && (
                        <span className="rs-table-chip">
                          Bàn mong muốn: <strong>{table.name}</strong> ({table.area}) · {table.capacity} chỗ
                          <button type="button" onClick={onClearTable} aria-label="Bỏ chọn bàn"><X size={13} /></button>
                        </span>
                      )}
                      {websiteConfig?.showFloorMapOnHome !== false && (
                        <a href="#floor-plans" className="rs-table-link">Điều hướng lên sơ đồ bàn ↑</a>
                      )}
                    </div>
                  </div>
                )}

                <div className="form-field-group full-width">
                  <label className="field-label" htmlFor="rs-note">Nguyện vọng chỗ ngồi &amp; ghi chú</label>
                  <input id="rs-note" name="note" value={form.note} onChange={set} placeholder="VD: Ngồi sảnh chính gần cửa sổ, khu yên tĩnh, có ghế trẻ em..." className="field-input" />
                </div>
              </div>

              {needDeposit && (
                <div className="rs-deposit need">
                  Yêu cầu này cần <strong>đặt cọc {depositValue.toLocaleString('vi-VN')}đ</strong> ({table?.area === 'Phòng VIP Royal' ? 'phòng VIP' : `nhóm từ ${minDepositGuests} khách`}), trừ vào hoá đơn khi thanh toán.
                </div>
              )}

              {(error || overCapacity) && (
                <div className="rs-error" role="alert">
                  <AlertCircle size={15} />
                  <span>{error || `${table.name} chỉ phục vụ tối đa ${table.capacity} khách — hãy chọn bàn khác hoặc bỏ chọn bàn.`}</span>
                </div>
              )}

              <div className="form-submit-row">
                <button type="submit" className="btn-submit-reservation">
                  <Sparkles size={16} />
                  <span>GỬI YÊU CẦU ĐẶT BÀN</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
