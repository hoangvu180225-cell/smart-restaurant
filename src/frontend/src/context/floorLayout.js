// Sơ đồ mặt bằng dựng từ một loại bàn duy nhất: BÀN ĐÔI (2 chỗ).
// Bàn 4 / 8 / 10 chỗ là "bàn ghép" từ 2 / 4 / 5 bàn đôi đặt sát nhau.
// units: từng bàn đôi vật lý trên lưới (col, row).
// tables: bàn logic mà khách ngồi, gồm 1..5 bàn đôi.

export const MAX_UNITS_PER_TABLE = 5; // tối đa 10 chỗ

// Các khu vực (tạm thời 3 phòng — thêm phần tử để mở rộng). Kích thước phòng (cols × rows ô bàn đôi)
// ôm sát cách bố trí bàn; sau này cho phép cấu hình kích thước phòng.
export const FLOOR_AREAS = [
  { key: 'HG', name: 'Sảnh Hoàng Gia', short: 'Hoàng Gia', cols: 9, rows: 6, door: 'CỬA CHÍNH' },
  { key: 'SV', name: 'Sân Vườn Ngoài Trời', short: 'Sân Vườn', cols: 8, rows: 8, door: 'LỐI RA SÂN VƯỜN' },
  {
    key: 'VIP', name: 'Phòng VIP Royal', short: 'VIP Royal', cols: 9, rows: 7, door: 'CỬA PHÒNG VIP',
    // Vật cản cố định trong phòng (không đặt bàn lên được)
    blocks: [{ label: 'Quầy', col: 0, row: 0, w: 5, h: 4 }],
  },
];
const areaOf = (key) => FLOOR_AREAS.find(a => a.key === key) || FLOOR_AREAS[0];
export const rowsOf = (key) => areaOf(key).rows;
export const colsOf = (key) => areaOf(key).cols;
const blockCells = (key) => (areaOf(key).blocks || []).flatMap(b =>
  Array.from({ length: b.w * b.h }, (_, k) => `${b.col + (k % b.w)},${b.row + Math.floor(k / b.w)}`));

// Bàn: [tên, số bàn đôi, cột, hàng, hướng ghép 'h' ngang | 'v' dọc]
let unitSeq = 0;
function lay(area, specs) {
  const units = [];
  const tables = specs.map(([name, n, col, row, dir = 'h']) => {
    const ids = Array.from({ length: n }, (_, k) => {
      const id = `B${String(++unitSeq).padStart(2, '0')}`;
      units.push({ id, area, col: dir === 'h' ? col + k : col, row: dir === 'v' ? row + k : row });
      return id;
    });
    return { id: `L-${name.replace(' ', '')}`, name, area, unitIds: ids, status: 'AVAILABLE' };
  });
  return { units, tables };
}
const parts = [
  lay('HG', [
    ['HG 1', 1, 1, 1], ['HG 2', 1, 3, 1], ['HG 3', 1, 5, 1], ['HG 4', 1, 7, 1],
    ['HG 5', 2, 1, 4], ['HG 6', 2, 4, 4], ['HG 7', 2, 7, 3, 'v'],
  ]),
  lay('SV', [
    ['SV 1', 3, 1, 1], ['SV 2', 2, 5, 1],
    ['SV 3', 3, 1, 4, 'v'], ['SV 4', 1, 3, 3], ['SV 5', 2, 3, 5, 'v'],
    ['SV 6', 1, 6, 4], ['SV 7', 1, 6, 6],
  ]),
  lay('VIP', [
    ['VIP 1', 2, 6, 1], ['VIP 2', 3, 1, 5], ['VIP 3', 3, 5, 5],
  ]),
];
export const INITIAL_FLOOR = {
  units: parts.flatMap(p => p.units),
  tables: parts.flatMap(p => p.tables),
};

/** Lọc sơ đồ của một khu */
export const floorOfArea = (floor, areaKey) => ({
  units: floor.units.filter(u => u.area === areaKey),
  tables: floor.tables.filter(t => t.area === areaKey),
});

/** Gắn trạng thái thật (bàn, khách, tạm tính) từ dữ liệu vận hành theo tên bàn */
export function withLiveStatus(floor, tables, orders) {
  return {
    ...floor,
    tables: floor.tables.map(ft => {
      const t = tables.find(x => x.name === ft.name);
      if (!t) return ft;
      const tableOrders = orders.filter(o => o.tableId === t.id);
      const amount = tableOrders.flatMap(o => o.items).reduce((s, i) => s + i.qty * i.price, 0);
      const first = tableOrders.map(o => new Date(o.createdAt).getTime()).sort()[0];
      return {
        ...ft,
        tableId: t.id,
        depositPaid: t.depositPaid,
        phone: t.phone,
        source: t.source,
        seatedAt: first ? new Date(first).toTimeString().slice(0, 5) : undefined,
        status: t.status,
        guests: t.guests,
        reserveTime: t.reserveTime,
        guestName: t.customer,
        amount: amount || undefined,
        minutes: first ? Math.max(1, Math.round((Date.now() - first) / 60000)) : undefined,
      };
    }),
  };
}

export const seatsOf = (table) => table.unitIds.length * 2;

export function unitMap(floor) {
  return Object.fromEntries(floor.units.map(u => [u.id, u]));
}

export function bboxOf(table, floor) {
  const map = unitMap(floor);
  const us = table.unitIds.map(id => map[id]).filter(Boolean);
  const cols = us.map(u => u.col);
  const rows = us.map(u => u.row);
  return {
    minCol: Math.min(...cols), maxCol: Math.max(...cols),
    minRow: Math.min(...rows), maxRow: Math.max(...rows),
  };
}

const occupiedCells = (floor, area, exceptUnitIds = []) => new Set([
  ...floor.units.filter(u => u.area === area && !exceptUnitIds.includes(u.id)).map(u => `${u.col},${u.row}`),
  ...blockCells(area),
]);

const inGrid = (area, c, r) => c >= 0 && r >= 0 && c < colsOf(area) && r < rowsOf(area);

// Tên bàn mới trong khu: tiền tố khu + số tiếp theo (HG 7, SV 4, ...)
const nextName = (floor, area) => {
  const nums = floor.tables.filter(t => t.area === area).map(t => Number(t.name.split(' ').pop()) || 0);
  return `${area} ${Math.max(0, ...nums) + 1}`;
};

/** Di chuyển cả bàn (giữ nguyên hình dạng) tới ô (col,row) cho góc trên-trái. */
export function moveTable(floor, tableId, col, row) {
  const table = floor.tables.find(t => t.id === tableId);
  if (!table) return { floor, error: 'Không tìm thấy bàn' };
  const box = bboxOf(table, floor);
  const dc = col - box.minCol;
  const dr = row - box.minRow;
  const taken = occupiedCells(floor, table.area, table.unitIds);
  const map = unitMap(floor);
  for (const id of table.unitIds) {
    const u = map[id];
    const c = u.col + dc;
    const r = u.row + dr;
    if (!inGrid(table.area, c, r) || taken.has(`${c},${r}`)) return { floor, error: 'Vị trí mới bị trùng bàn khác hoặc ra ngoài sàn' };
  }
  return {
    floor: {
      ...floor,
      units: floor.units.map(u => table.unitIds.includes(u.id) ? { ...u, col: u.col + dc, row: u.row + dr } : u),
    },
  };
}

/** Ghép bàn nguồn vào bàn đích: các bàn đôi của nguồn được kéo sát vào cạnh bàn đích. */
export function joinTables(floor, sourceId, targetId) {
  if (sourceId === targetId) return { floor };
  const src = floor.tables.find(t => t.id === sourceId);
  const dst = floor.tables.find(t => t.id === targetId);
  if (!src || !dst) return { floor, error: 'Không tìm thấy bàn' };
  if (src.area !== dst.area) return { floor, error: 'Chỉ ghép được bàn trong cùng khu vực' };
  if (src.unitIds.length + dst.unitIds.length > MAX_UNITS_PER_TABLE) {
    return { floor, error: `Bàn ghép tối đa ${MAX_UNITS_PER_TABLE * 2} chỗ` };
  }
  if (src.status === 'OCCUPIED' && dst.status === 'OCCUPIED') {
    return { floor, error: 'Không ghép 2 bàn đều đang có khách' };
  }

  // Tìm ô trống sát bàn đích cho từng bàn đôi của nguồn (ưu tiên phải, trái, dưới, trên)
  const taken = occupiedCells(floor, dst.area, src.unitIds);
  const map = unitMap(floor);
  const placed = [];
  const groupCells = dst.unitIds.map(id => map[id]).map(u => [u.col, u.row]);
  for (const uid of src.unitIds) {
    let spot = null;
    for (const [c, r] of groupCells) {
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (inGrid(dst.area, nc, nr) && !taken.has(`${nc},${nr}`)) { spot = [nc, nr]; break; }
      }
      if (spot) break;
    }
    if (!spot) return { floor, error: 'Không còn chỗ trống sát bàn đích để ghép' };
    taken.add(`${spot[0]},${spot[1]}`);
    groupCells.push(spot);
    placed.push({ uid, col: spot[0], row: spot[1] });
  }

  const merged = {
    ...dst,
    unitIds: [...dst.unitIds, ...src.unitIds],
    status: dst.status === 'AVAILABLE' ? src.status : dst.status,
    guests: (dst.guests || 0) + (src.guests || 0) || undefined,
    amount: (dst.amount || 0) + (src.amount || 0) || undefined,
  };
  return {
    floor: {
      units: floor.units.map(u => {
        const p = placed.find(x => x.uid === u.id);
        return p ? { ...u, col: p.col, row: p.row } : u;
      }),
      tables: floor.tables.filter(t => t.id !== sourceId).map(t => t.id === targetId ? merged : t),
    },
  };
}

/** Tách bàn ghép thành các bàn đôi riêng lẻ. */
export function splitTable(floor, tableId) {
  const table = floor.tables.find(t => t.id === tableId);
  if (!table || table.unitIds.length < 2) return { floor };
  if (table.status === 'OCCUPIED') return { floor, error: 'Bàn đang có khách, không thể tách' };
  const [first, ...rest] = table.unitIds;
  const base = Math.max(0, ...floor.tables.filter(t => t.area === table.area).map(t => Number(t.name.split(' ').pop()) || 0));
  const others = rest.map((uid, k) => ({ id: `L-${uid}`, name: `${table.area} ${base + k + 1}`, area: table.area, unitIds: [uid], status: 'AVAILABLE' }));
  return {
    floor: {
      ...floor,
      tables: floor.tables.flatMap(t => t.id === tableId ? [{ ...t, unitIds: [first] }, ...others] : [t]),
    },
  };
}

export function renameTable(floor, tableId, name) {
  return { floor: { ...floor, tables: floor.tables.map(t => t.id === tableId ? { ...t, name } : t) } };
}

/** Thêm một bàn đôi mới vào ô trống đầu tiên của khu. */
export function addUnitTable(floor, area = 'HG') {
  const taken = occupiedCells(floor, area);
  const nextNum = Math.max(...floor.units.map(u => Number(u.id.slice(1)))) + 1;
  const uid = `B${String(nextNum).padStart(2, '0')}`;
  const free = (c, r) => !taken.has(`${c},${r}`);
  for (let r = 0; r < rowsOf(area); r++) {
    for (let c = 0; c < colsOf(area); c++) {
      // ô trống và không chạm bàn khác (tránh trông như bàn ghép)
      if (free(c, r) && free(c - 1, r) && free(c + 1, r) && free(c, r - 1) && free(c, r + 1)) {
        return {
          floor: {
            units: [...floor.units, { id: uid, area, col: c, row: r }],
            tables: [...floor.tables, { id: `L-${uid}`, name: nextName(floor, area), area, unitIds: [uid], status: 'AVAILABLE' }],
          },
          newTableId: `L-${uid}`,
        };
      }
    }
  }
  return { floor, error: 'Khu vực đã kín chỗ' };
}

// Sơ đồ mẫu nằm trong state của RestaurantProvider: khi file này đổi, tải lại trang
// để không ghép dữ liệu bàn cũ (trong bộ nhớ) với kích thước phòng mới.
if (import.meta.hot) import.meta.hot.decline();
