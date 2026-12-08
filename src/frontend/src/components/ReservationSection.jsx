import React, { useState, useEffect } from 'react';
import { CheckCircle, Sparkles, X, AlertCircle } from 'lucide-react';
import { useRestaurant, AREAS } from '../context/RestaurantContext';

const localISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const LUNCH = ['11:00', '11:30', '12:00', '12:30', '13:00'];
const DINNER = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];

const emptyForm = () => ({ name: '', phone: '', email: '', date: localISO(), time: '19:00', guests: 2, note: '' });

export default function ReservationSection({ table, onClearTable, preselectedMenu }) {
  const { addReservation, reservations } = useRestaurant();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);
  const [area, setArea] = useState(''); // '' = không yêu cầu khu vực, nhà hàng tự sắp xếp

  useEffect(() => {
    if (preselectedMenu) setForm(f => ({ ...f, note: f.note.includes(preselectedMenu) ? f.note : `Chọn trước: ${preselectedMenu}${f.note ? ' · ' + f.note : ''}` }));
  }, [preselectedMenu]);

  // Chọn bàn trên sơ đồ → gợi ý số khách theo sức chứa
  useEffect(() => {
    if (!table) return;
    setArea(table.area);
    setForm(f => ({ ...f, guests: Math.min(Math.max(f.guests, 1), table.capacity) }));
  }, [table]);

  const set = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: name === 'guests' ? Number(value) : value }));
    setError('');
  };

  const guests = Number(form.guests) || 1;
  const needDeposit = area === 'Phòng VIP Royal' || guests >= 6;
  const overCapacity = table && guests > table.capacity;
  const pastTime = form.date === localISO() && form.time < new Date().toTimeString().slice(0, 5);
  const sameDay = reservations.filter(r => r.date === form.date && (!area || r.area === area) && r.status !== 'CANCELLED').length;

  const changeArea = (value) => {
    setArea(value);
    if (table && table.area !== value) onClearTable();
  };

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
      guests, area, tableName: '', preferredTable: table?.name || '', note: form.note.trim(), source: 'Website',
    });
    setBooked(res);
  };

  const reset = () => {
    setBooked(null);
    setForm(emptyForm());
    setArea('');
    onClearTable();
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
            <span className="form-legend-badge">Xác nhận trực tuyến 24/7</span>
          </div>

          {booked ? (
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
                  <span className="v-val highlight">{booked.deposit ? `${booked.deposit.toLocaleString('vi-VN')}đ (thanh toán khi xác nhận)` : 'Không cần đặt cọc'}</span>
                </div>
                {booked.note && <div className="voucher-row"><span className="v-label">Ghi chú:</span><span className="v-val">{booked.note}</span></div>}
              </div>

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
                  <select id="rs-guests" name="guests" value={form.guests} onChange={set} className="field-input select">
                    {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>{n} khách</option>
                    ))}
                  </select>
                </div>

                <div className="form-field-group full-width">
                  <label className="field-label" htmlFor="rs-area">Khu vực (không bắt buộc)</label>
                  <select id="rs-area" value={area} onChange={(e) => changeArea(e.target.value)} className="field-input select">
                    <option value="">Không yêu cầu — nhà hàng sắp xếp</option>
                    {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                  <div className="rs-table-line">
                    {table ? (
                      <span className="rs-table-chip">
                        Bàn mong muốn: <strong>{table.name}</strong> · {table.capacity} chỗ
                        <button type="button" onClick={onClearTable} aria-label="Bỏ chọn bàn"><X size={13} /></button>
                      </span>
                    ) : (
                      <a href="#floor-plans" className="rs-table-link">Chọn bàn cụ thể trên sơ đồ (không bắt buộc)</a>
                    )}
                    <span className="rs-table-hint">{sameDay} lượt đặt khác {area ? 'tại khu này ' : ''}trong ngày</span>
                  </div>
                </div>

                <div className="form-field-group full-width">
                  <label className="field-label" htmlFor="rs-note">Ghi chú / yêu cầu đặc biệt</label>
                  <input id="rs-note" name="note" value={form.note} onChange={set} placeholder="VD: Dị ứng hải sản, kỷ niệm ngày cưới, cần ghế trẻ em..." className="field-input" />
                </div>
              </div>

              <div className={`rs-deposit ${needDeposit ? 'need' : ''}`}>
                {needDeposit
                  ? <>Yêu cầu này cần <strong>đặt cọc 500.000đ</strong> ({area === 'Phòng VIP Royal' ? 'phòng VIP' : 'nhóm từ 6 khách'}), trừ vào hoá đơn khi thanh toán.</>
                  : <>Không cần đặt cọc cho yêu cầu này.</>}
              </div>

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
                <span className="submit-caption">Xác nhận trong 15 phút · Đổi lịch linh hoạt</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
