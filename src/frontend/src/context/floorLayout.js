// Sơ đồ mặt bằng dựng từ một loại bàn duy nhất: BÀN ĐÔI (2 chỗ).
// Bàn 4 / 8 / 10 chỗ là "bàn ghép" từ 2 / 4 / 5 bàn đôi đặt sát nhau.
// units: từng bàn đôi vật lý trên lưới (col, row).
// tables: bàn logic mà khách ngồi, gồm 1..5 bàn đôi.

export const GRID_COLS = 14;
export const GRID_ROWS = 8;
export const MAX_UNITS_PER_TABLE = 5; // tối đa 10 chỗ

export const INITIAL_FLOOR = {
  units: [
    { id: 'B01', col: 1, row: 1 },
    { id: 'B02', col: 3, row: 2 },
    { id: 'B03', col: 1, row: 4 },
    { id: 'B04', col: 6, row: 1 }, { id: 'B05', col: 7, row: 1 },
    { id: 'B06', col: 10, row: 1 },
    { id: 'B07', col: 12, row: 2 },
    { id: 'B08', col: 4, row: 4 }, { id: 'B09', col: 5, row: 4 },
    { id: 'B10', col: 4, row: 5 }, { id: 'B11', col: 5, row: 5 },
    { id: 'B12', col: 1, row: 6 },
    { id: 'B13', col: 7, row: 6 }, { id: 'B14', col: 8, row: 6 }, { id: 'B15', col: 9, row: 6 },
    { id: 'B16', col: 10, row: 6 }, { id: 'B17', col: 11, row: 6 },
    { id: 'B18', col: 9, row: 3 },
    { id: 'B19', col: 12, row: 4 }, { id: 'B20', col: 12, row: 5 },
  ],
  tables: [
    { id: 'L01', name: 'HG 1', unitIds: ['B01'], status: 'AVAILABLE' },
    { id: 'L02', name: 'HG 2', unitIds: ['B02'], status: 'OCCUPIED', guests: 2, amount: 640000, minutes: 35 },
    { id: 'L03', name: 'HG 3', unitIds: ['B03'], status: 'DIRTY' },
    { id: 'L04', name: 'HG 4', unitIds: ['B04', 'B05'], status: 'OCCUPIED', guests: 4, amount: 2450000, minutes: 40 },
    { id: 'L05', name: 'HG 5', unitIds: ['B06'], status: 'RESERVED', reserveTime: '19:30', guestName: 'Chị Lan Anh' },
    { id: 'L06', name: 'HG 6', unitIds: ['B07'], status: 'AVAILABLE' },
    { id: 'L07', name: 'HG 7', unitIds: ['B08', 'B09', 'B10', 'B11'], status: 'OCCUPIED', guests: 7, amount: 6820000, minutes: 52 },
    { id: 'L08', name: 'HG 8', unitIds: ['B12'], status: 'AVAILABLE' },
    { id: 'L09', name: 'HG 9', unitIds: ['B13', 'B14', 'B15', 'B16', 'B17'], status: 'RESERVED', reserveTime: '20:00', guestName: 'Anh Đình Trọng' },
    { id: 'L10', name: 'HG 10', unitIds: ['B18'], status: 'OCCUPIED', guests: 2, amount: 420000, minutes: 12 },
    { id: 'L11', name: 'HG 11', unitIds: ['B19', 'B20'], status: 'AVAILABLE' },
  ],
};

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

const occupiedCells = (floor, exceptUnitIds = []) => new Set(
  floor.units.filter(u => !exceptUnitIds.includes(u.id)).map(u => `${u.col},${u.row}`)
);

const inGrid = (c, r) => c >= 0 && r >= 0 && c < GRID_COLS && r < GRID_ROWS;

/** Di chuyển cả bàn (giữ nguyên hình dạng) tới ô (col,row) cho góc trên-trái. */
export function moveTable(floor, tableId, col, row) {
  const table = floor.tables.find(t => t.id === tableId);
  if (!table) return { floor, error: 'Không tìm thấy bàn' };
  const box = bboxOf(table, floor);
  const dc = col - box.minCol;
  const dr = row - box.minRow;
  const taken = occupiedCells(floor, table.unitIds);
  const map = unitMap(floor);
  for (const id of table.unitIds) {
    const u = map[id];
    const c = u.col + dc;
    const r = u.row + dr;
    if (!inGrid(c, r) || taken.has(`${c},${r}`)) return { floor, error: 'Vị trí mới bị trùng bàn khác hoặc ra ngoài sàn' };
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
  if (src.unitIds.length + dst.unitIds.length > MAX_UNITS_PER_TABLE) {
    return { floor, error: `Bàn ghép tối đa ${MAX_UNITS_PER_TABLE * 2} chỗ` };
  }
  if (src.status === 'OCCUPIED' && dst.status === 'OCCUPIED') {
    return { floor, error: 'Không ghép 2 bàn đều đang có khách' };
  }

  // Tìm ô trống sát bàn đích cho từng bàn đôi của nguồn (ưu tiên phải, trái, dưới, trên)
  const taken = occupiedCells(floor, src.unitIds);
  const map = unitMap(floor);
  const placed = [];
  const groupCells = dst.unitIds.map(id => map[id]).map(u => [u.col, u.row]);
  for (const uid of src.unitIds) {
    let spot = null;
    for (const [c, r] of groupCells) {
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (inGrid(nc, nr) && !taken.has(`${nc},${nr}`)) { spot = [nc, nr]; break; }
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
  const others = rest.map(uid => ({ id: `L-${uid}`, name: `HG ${Number(uid.slice(1))}`, unitIds: [uid], status: 'AVAILABLE' }));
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

/** Thêm một bàn đôi mới vào ô trống đầu tiên. */
export function addUnitTable(floor) {
  const taken = occupiedCells(floor);
  const nextNum = Math.max(...floor.units.map(u => Number(u.id.slice(1)))) + 1;
  const uid = `B${String(nextNum).padStart(2, '0')}`;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (!taken.has(`${c},${r}`)) {
        return {
          floor: {
            units: [...floor.units, { id: uid, col: c, row: r }],
            tables: [...floor.tables, { id: `L-${uid}`, name: `HG ${Number(uid.slice(1))}`, unitIds: [uid], status: 'AVAILABLE' }],
          },
          newTableId: `L-${uid}`,
        };
      }
    }
  }
  return { floor, error: 'Sàn đã kín chỗ' };
}
