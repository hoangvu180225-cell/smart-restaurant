const STATION_LABELS = {
  HOT_KITCHEN: 'Bếp Nóng',
  COLD_KITCHEN: 'Bếp Lạnh',
  BAR: 'Quầy Bar',
};

export function mapApiTable(t) {
  return {
    id: String(t.id),
    dbId: t.id,
    name: t.table_number,
    area: t.area_name || '',
    areaId: t.area_id,
    capacity: t.capacity,
    status: t.status,
    qrToken: t.qr_code_token,
    activeSessionId: t.active_session_id || null,
    guests: t.active_session_id ? Math.min(t.capacity, 4) : null,
    phone: t.host_phone || '',
    currentSubtotal: Number(t.current_subtotal || 0),
    currentTotal: Number(t.current_total || 0),
  };
}

export function mapApiMenuItem(m) {
  return {
    id: String(m.id),
    dbId: m.id,
    name: m.name,
    category: m.category_name || 'Thực Đơn',
    categoryId: m.category_id,
    station: STATION_LABELS[m.station] || 'Bếp Nóng',
    rawStation: m.station,
    price: Number(m.price),
    image: m.image_url || '/assets/plated_seabass.jpg',
    description: m.description || '',
    isOutOfStock: !m.is_available,
    prepTimeMinutes: m.prep_time_minutes || 15,
  };
}

export function mapApiReservation(r) {
  const iso = r.reservation_time ? new Date(r.reservation_time).toISOString() : '';
  return {
    id: String(r.id),
    dbId: r.id,
    code: r.booking_code,
    name: r.customer_name,
    phone: r.customer_phone,
    email: r.customer_email || '',
    guests: r.guest_count,
    area: r.preferred_area_name || '',
    date: iso ? iso.slice(0, 10) : '',
    time: iso ? iso.slice(11, 16) : '',
    status: r.status,
    tableName: r.assigned_table_number || '',
    deposit: Number(r.deposit_amount || 0),
    hostOtp: r.host_otp,
    note: r.note || '',
    source: r.source || 'Website',
  };
}

export function mapApiServiceCall(sc) {
  return {
    id: String(sc.id),
    dbId: sc.id,
    tableId: String(sc.table_id),
    tableName: sc.table_number || `Bàn ${sc.table_id}`,
    type: sc.details || sc.call_type,
    time: sc.created_at ? new Date(sc.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : 'Vừa xong',
    status: sc.status,
  };
}

export function mapRoleToPath(role, username) {
  if (username === 'guest_qr') return '/order';
  switch (role) {
    case 'ADMIN':
    case 'MANAGER':
      return '/dashboard';
    case 'CHEF':
      return '/kds';
    case 'STAFF_CONCIERGE':
      return '/staff';
    default:
      return '/';
  }
}

