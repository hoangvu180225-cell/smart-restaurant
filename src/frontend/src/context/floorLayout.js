// Sơ đồ mặt bằng dựng từ một loại bàn duy nhất: BÀN ĐÔI (2 chỗ).
// Bàn 4 / 8 / 10 chỗ là "bàn ghép" từ 2 / 4 / 5 bàn đôi đặt sát nhau.
// units: từng bàn đôi vật lý trên lưới (col, row).
// tables: bàn logic mà khách ngồi, gồm 1..5 bàn đôi.

export const MAX_UNITS_PER_TABLE = 5; // tối đa 10 chỗ

// Các khu vực mặc định (có thể thêm phòng mới và thay đổi kích thước phòng).
export const FLOOR_AREAS = [
  { key: 'HG', name: 'Sảnh Hoàng Gia', short: 'Hoàng Gia', cols: 9, rows: 6, door: 'CỬA CHÍNH' },
  { key: 'SV', name: 'Sân Vườn Ngoài Trời', short: 'Sân Vườn', cols: 8, rows: 8, door: 'LỐI RA SÂN VƯỜN' },
  {
    key: 'VIP', name: 'Phòng VIP Royal', short: 'VIP Royal', cols: 9, rows: 7, door: 'CỬA PHÒNG VIP',
    // Vật cản cố định trong phòng (không đặt bàn lên được)
    blocks: [{ label: 'Quầy', col: 0, row: 0, w: 5, h: 4 }],
  },
];

export const areasOf = (floor) => (floor?.areas && floor.areas.length ? floor.areas : FLOOR_AREAS);
const areaOf = (floor, key) => {
  const list = areasOf(floor);
  return list.find(a => a.key === key) || list[0];
};
export const rowsOf = (floorOrKey, key) => (typeof floorOrKey === 'string' ? areaOf(null, floorOrKey).rows : areaOf(floorOrKey, key).rows);
export const colsOf = (floorOrKey, key) => (typeof floorOrKey === 'string' ? areaOf(null, floorOrKey).cols : areaOf(floorOrKey, key).cols);
const blockCells = (floor, key) => (areaOf(floor, key).blocks || []).flatMap(b =>
  Array.from({ length: b.w * b.h }, (_, k) => `${b.col + (k % b.w)},${b.row + Math.floor(k / b.w)}`));

export const makeQrToken = (name) =>
  `qr-token-${String(name || 'table').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

export const getTableOrderUrl = (table) => {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const slug = encodeURIComponent(table.tableId || table.id || table.name);
  const token = table.qrToken || makeQrToken(table.name);
  return `${origin}/order/${slug}?token=${encodeURIComponent(token)}`;
};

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
    return { id: `L-${name.replace(' ', '')}`, name, area, unitIds: ids, status: 'AVAILABLE', qrToken: makeQrToken(name) };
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
  areas: FLOOR_AREAS,
  units: parts.flatMap(p => p.units),
  tables: parts.flatMap(p => p.tables),
};

/** Lọc sơ đồ của một khu */
export const floorOfArea = (floor, areaKey) => ({
  areas: areasOf(floor),
  units: floor.units.filter(u => u.area === areaKey),
  tables: floor.tables.filter(t => t.area === areaKey),
});

const normTableName = (s) =>
  String(s || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/^([A-Z]+)0+(\d+)$/, '$1$2');

/** Gắn trạng thái thật (bàn, khách, tạm tính) từ dữ liệu vận hành theo tên bàn */
export function withLiveStatus(floor, tables, orders) {
  return {
    ...floor,
    tables: floor.tables.map(ft => {
      const targetKey = normTableName(ft.name);
      const t = tables.find(x => x.name === ft.name || normTableName(x.name) === targetKey);
      if (!t) return ft;
      const tableOrders = orders.filter(o => o.tableId === t.id);
      const amount = tableOrders.flatMap(o => o.items).reduce((s, i) => s + i.qty * i.price, 0);
      const first = tableOrders.map(o => new Date(o.createdAt).getTime()).sort()[0];
      return {
        ...ft,
        tableId: t.id,
        qrToken: t.qrToken || ft.qrToken || makeQrToken(ft.name),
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
  ...blockCells(floor, area),
]);

const inGrid = (floor, area, c, r) => c >= 0 && r >= 0 && c < colsOf(floor, area) && r < rowsOf(floor, area);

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
    if (!inGrid(floor, table.area, c, r) || taken.has(`${c},${r}`)) return { floor, error: 'Vị trí mới bị trùng bàn khác hoặc ra ngoài sàn' };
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
        if (inGrid(floor, dst.area, nc, nr) && !taken.has(`${nc},${nr}`)) { spot = [nc, nr]; break; }
      }
      if (spot) break;
    }
    if (!spot) return { floor, error: 'Không còn chỗ trống sát bàn đích để ghép' };
    taken.add(`${spot[0]},${spot[1]}`);
    groupCells.push(spot);
    placed.push({ uid, col: spot[0], row: spot[1] });
  }

  const srcTokens = [
    ...(src.mergedQrTokens || []),
    src.qrToken || makeQrToken(src.name),
  ].filter(Boolean);
  const srcAliases = [
    ...(src.mergedAliases || []),
    src.id,
    src.tableId,
    src.name,
  ].filter(Boolean);

  const srcSubTables = [
    ...(src.mergedSubTables || []),
    { id: src.id, name: src.name, qrToken: src.qrToken || makeQrToken(src.name) },
  ];

  const merged = {
    ...dst,
    unitIds: [...dst.unitIds, ...src.unitIds],
    qrToken: dst.qrToken || makeQrToken(dst.name),
    mergedQrTokens: Array.from(new Set([...(dst.mergedQrTokens || []), ...srcTokens])),
    mergedAliases: Array.from(new Set([...(dst.mergedAliases || []), ...srcAliases])),
    mergedSubTables: [
      ...(dst.mergedSubTables || []),
      ...srcSubTables.filter(st => !(dst.mergedSubTables || []).some(x => x.qrToken === st.qrToken)),
    ],
    status: dst.status === 'AVAILABLE' ? src.status : dst.status,
    guests: (dst.guests || 0) + (src.guests || 0) || undefined,
    amount: (dst.amount || 0) + (src.amount || 0) || undefined,
  };
  return {
    floor: {
      ...floor,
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
  const others = rest.map((uid, k) => {
    const tName = `${table.area} ${base + k + 1}`;
    return { id: `L-${uid}`, name: tName, area: table.area, unitIds: [uid], status: 'AVAILABLE', qrToken: makeQrToken(tName) };
  });
  return {
    floor: {
      ...floor,
      tables: floor.tables.flatMap(t => t.id === tableId
        ? [{ ...t, unitIds: [first], mergedQrTokens: [], mergedAliases: [], mergedSubTables: [] }, ...others]
        : [t]),
    },
  };
}

export function renameTable(floor, tableId, name) {
  return { floor: { ...floor, tables: floor.tables.map(t => t.id === tableId ? { ...t, name } : t) } };
}

/** Tìm bàn đại diện khi khách quét QR (hỗ trợ tự động trỏ QR của bàn phụ về bàn chính khi đã ghép). */
export function resolveMergedTableTarget(floor, tables, paramTableId, tokenParam) {
  const norm = (s) => String(s || '').trim().toLowerCase().replace(/[\s-]+/g, '');
  const decoded = paramTableId ? decodeURIComponent(paramTableId) : '';

  // 1. Ưu tiên kiểm tra xem QR/param có thuộc bàn đã ghép trên sơ đồ không
  const floorMatch = (floor?.tables || []).find(ft => {
    if (tokenParam && (ft.qrToken === tokenParam || (ft.mergedQrTokens || []).includes(tokenParam))) return true;
    if (!decoded) return false;
    if (ft.id === decoded || ft.tableId === decoded || norm(ft.name) === norm(decoded)) return true;
    return (ft.mergedAliases || []).some(a => String(a) === decoded || norm(a) === norm(decoded));
  });

  if (floorMatch) {
    const live = tables.find(t => t.id === floorMatch.tableId || t.id === floorMatch.id || norm(t.name) === norm(floorMatch.name));
    if (live) {
      return {
        ...live,
        isMergedGroup: floorMatch.unitIds.length > 1 && (floorMatch.mergedAliases?.length > 0),
        mergedCount: floorMatch.unitIds.length,
      };
    }
    return {
      id: floorMatch.tableId || floorMatch.id,
      name: floorMatch.name,
      area: floorMatch.area,
      capacity: floorMatch.unitIds.length * 2,
      status: floorMatch.status || 'AVAILABLE',
      qrToken: floorMatch.qrToken || makeQrToken(floorMatch.name),
      isMergedGroup: floorMatch.unitIds.length > 1 && (floorMatch.mergedAliases?.length > 0),
      mergedCount: floorMatch.unitIds.length,
    };
  }

  // 2. Fallback tìm trực tiếp trong danh sách tables
  if (tokenParam) {
    const byToken = tables.find(t => t.qrToken === tokenParam);
    if (byToken) return byToken;
  }
  if (decoded) {
    const byId = tables.find(t => t.id === decoded || norm(t.name) === norm(decoded));
    if (byId) return byId;
  }
  return null;
}
export function addUnitTable(floor, area = 'HG') {
  const taken = occupiedCells(floor, area);
  const maxUnit = floor.units.reduce((m, u) => Math.max(m, Number(u.id.slice(1)) || 0), 0);
  const uid = `B${String(maxUnit + 1).padStart(2, '0')}`;
  const free = (c, r) => !taken.has(`${c},${r}`);
  const rows = rowsOf(floor, area);
  const cols = colsOf(floor, area);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // ô trống và không chạm bàn khác (tránh trông như bàn ghép)
      if (free(c, r) && free(c - 1, r) && free(c + 1, r) && free(c, r - 1) && free(c, r + 1)) {
        const tName = nextName(floor, area);
        return {
          floor: {
            ...floor,
            units: [...floor.units, { id: uid, area, col: c, row: r }],
            tables: [...floor.tables, { id: `L-${uid}`, name: tName, area, unitIds: [uid], status: 'AVAILABLE', qrToken: makeQrToken(tName) }],
          },
          newTableId: `L-${uid}`,
        };
      }
    }
  }
  return { floor, error: 'Khu vực đã kín chỗ, hãy mở rộng kích thước phòng (+)' };
}

/** Sinh bố cục bàn tự động cho N bàn trong một phòng. */
function buildAutoLayout(floor, areaKey, tableCount, seatsPerTable = 2) {
  const count = Math.max(1, Math.min(40, Number(tableCount) || 1));
  const unitsPerTable = Math.max(1, Math.min(MAX_UNITS_PER_TABLE, Math.round((Number(seatsPerTable) || 2) / 2)));
  const perRow = Math.max(1, Math.ceil(Math.sqrt(count)));
  const numRows = Math.ceil(count / perRow);

  // Mỗi bàn chiếm (unitsPerTable) ô ngang + 1 ô lối đi, mỗi hàng bàn cách nhau 1 ô lối đi
  const cols = Math.max(4, perRow * (unitsPerTable + 1) + 1);
  const rows = Math.max(4, numRows * 2 + 1);

  let unitCounter = floor.units.reduce((m, u) => Math.max(m, Number(u.id.slice(1)) || 0), 0);
  const newUnits = [];
  const newTables = [];

  for (let i = 0; i < count; i++) {
    const rIdx = Math.floor(i / perRow);
    const cIdx = i % perRow;
    const baseCol = 1 + cIdx * (unitsPerTable + 1);
    const baseRow = 1 + rIdx * 2;
    const unitIds = [];

    for (let k = 0; k < unitsPerTable; k++) {
      const uid = `B${String(++unitCounter).padStart(2, '0')}`;
      newUnits.push({ id: uid, area: areaKey, col: baseCol + k, row: baseRow });
      unitIds.push(uid);
    }

    const tName = `${areaKey} ${i + 1}`;
    newTables.push({
      id: `L-${areaKey}-${i + 1}-${Date.now().toString().slice(-4)}`,
      name: tName,
      area: areaKey,
      unitIds,
      status: 'AVAILABLE',
      qrToken: makeQrToken(tName),
    });
  }

  return { cols, rows, units: newUnits, tables: newTables };
}

/** Thêm phòng mới và tự động sinh sơ đồ bàn phù hợp với số bàn. */
export function addRoom(floor, { name, tableCount = 6, seatsPerTable = 2 }) {
  const cleanName = (name || '').trim();
  if (!cleanName) return { floor, error: 'Vui lòng nhập tên phòng' };

  const existingAreas = areasOf(floor);
  const words = cleanName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const baseKey = words.map(w => w[0].toUpperCase()).join('').slice(0, 4) || 'PH';
  let key = baseKey;
  let suffix = 2;
  while (existingAreas.some(a => a.key === key)) {
    key = `${baseKey}${suffix++}`;
  }

  const layout = buildAutoLayout(floor, key, tableCount, seatsPerTable);
  const newArea = {
    key,
    name: cleanName,
    short: cleanName.length > 14 ? `${cleanName.slice(0, 12)}…` : cleanName,
    cols: layout.cols,
    rows: layout.rows,
    door: `CỬA ${cleanName.toUpperCase()}`,
    blocks: [],
  };

  return {
    floor: {
      areas: [...existingAreas, newArea],
      units: [...floor.units, ...layout.units],
      tables: [...floor.tables, ...layout.tables],
    },
    newAreaKey: key,
    newTableId: layout.tables[0]?.id || null,
  };
}

/** Tự động sinh lại sơ đồ bàn của một phòng theo số lượng bàn mới. */
export function autoGenerateRoomLayout(floor, areaKey, tableCount, seatsPerTable = 2) {
  const existingAreas = areasOf(floor);
  const targetArea = existingAreas.find(a => a.key === areaKey);
  if (!targetArea) return { floor, error: 'Không tìm thấy phòng' };

  const hasOccupied = floor.tables.some(t => t.area === areaKey && t.status === 'OCCUPIED');
  if (hasOccupied) {
    return { floor, error: 'Phòng đang có bàn có khách, không thể sinh lại toàn bộ sơ đồ' };
  }

  const otherFloor = {
    ...floor,
    units: floor.units.filter(u => u.area !== areaKey),
    tables: floor.tables.filter(t => t.area !== areaKey),
  };
  const layout = buildAutoLayout(otherFloor, areaKey, tableCount, seatsPerTable);

  return {
    floor: {
      areas: existingAreas.map(a => a.key === areaKey ? { ...a, cols: layout.cols, rows: layout.rows, blocks: [] } : a),
      units: [...otherFloor.units, ...layout.units],
      tables: [...otherFloor.tables, ...layout.tables],
    },
    newTableId: layout.tables[0]?.id || null,
  };
}

/** Điều chỉnh kích thước phòng (+/- 1 ô ở 4 cạnh: top, bottom, left, right). */
export function resizeRoom(floor, areaKey, side, delta) {
  const existingAreas = areasOf(floor);
  const target = existingAreas.find(a => a.key === areaKey);
  if (!target) return { floor, error: 'Không tìm thấy phòng' };

  const isHorizontal = side === 'left' || side === 'right';
  const nextCols = isHorizontal ? target.cols + delta : target.cols;
  const nextRows = !isHorizontal ? target.rows + delta : target.rows;

  if (nextCols < 3 || nextRows < 3) {
    return { floor, error: 'Kích thước phòng tối thiểu là 3 × 3 ô' };
  }
  if (nextCols > 20 || nextRows > 18) {
    return { floor, error: 'Kích thước phòng tối đa là 20 × 18 ô' };
  }

  const roomUnits = floor.units.filter(u => u.area === areaKey);
  const roomBlocks = target.blocks || [];

  if (delta < 0) {
    if (side === 'right' && (roomUnits.some(u => u.col >= nextCols) || roomBlocks.some(b => b.col + b.w > nextCols))) {
      return { floor, error: 'Có bàn/vật cản sát cạnh phải, hãy kéo vào trong trước khi thu nhỏ!' };
    }
    if (side === 'bottom' && (roomUnits.some(u => u.row >= nextRows) || roomBlocks.some(b => b.row + b.h > nextRows))) {
      return { floor, error: 'Có bàn/vật cản sát cạnh dưới, hãy kéo vào trong trước khi thu nhỏ!' };
    }
    if (side === 'left' && (roomUnits.some(u => u.col <= 0) || roomBlocks.some(b => b.col <= 0))) {
      return { floor, error: 'Có bàn/vật cản sát cạnh trái, hãy kéo vào trong trước khi thu nhỏ!' };
    }
    if (side === 'top' && (roomUnits.some(u => u.row <= 0) || roomBlocks.some(b => b.row <= 0))) {
      return { floor, error: 'Có bàn/vật cản sát cạnh trên, hãy kéo vào trong trước khi thu nhỏ!' };
    }
  }

  const shiftCol = side === 'left' ? delta : 0;
  const shiftRow = side === 'top' ? delta : 0;

  return {
    floor: {
      ...floor,
      areas: existingAreas.map(a => a.key === areaKey ? {
        ...a,
        cols: nextCols,
        rows: nextRows,
        blocks: roomBlocks.map(b => ({ ...b, col: b.col + shiftCol, row: b.row + shiftRow })),
      } : a),
      units: floor.units.map(u => u.area === areaKey ? { ...u, col: u.col + shiftCol, row: u.row + shiftRow } : u),
    },
  };
}

// Sơ đồ mẫu nằm trong state của RestaurantProvider: khi file này đổi, tải lại trang
// để không ghép dữ liệu bàn cũ (trong bộ nhớ) với kích thước phòng mới.
if (import.meta.hot) import.meta.hot.decline();
