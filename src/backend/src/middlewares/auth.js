const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'smart_restaurant_super_secret_jwt_key_2026';

/**
 * Verify JWT Bearer token and attach req.user.
 */
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: { message: 'Missing or invalid Authorization header', status: 401 } });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: { message: 'Invalid or expired token', status: 401 } });
  }
}

/**
 * Optional JWT: attaches req.user if valid Bearer token is present, otherwise continues.
 */
function optionalJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.slice(7), JWT_SECRET);
    } catch (_) {
      // ignore invalid optional token
    }
  }
  next();
}

/**
 * Role-based access control middleware.
 */
function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Authentication required', status: 401 } });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: { message: `Forbidden: requires role [${allowedRoles.join(', ')}]`, status: 403 },
      });
    }
    next();
  };
}

/**
 * Resolve table from X-Table-Token header (QR code token).
 * If the scanned table is merged into a primary table, automatically redirect
 * to the primary table so all QR codes on merged tables share 1 session & 1 invoice.
 */
async function resolveTableToken(req, res, next) {
  const token = req.headers['x-table-token'];
  if (!token) {
    return res.status(401).json({ error: { message: 'Missing X-Table-Token header', status: 401 } });
  }
  try {
    const { rows } = await db.query(
      `SELECT t.*, a.name AS area_name, a.code AS area_code, a.surcharge_percent
       FROM tables t
       JOIN areas a ON a.id = t.area_id
       WHERE t.qr_code_token = $1`,
      [token]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: { message: 'Invalid X-Table-Token', status: 401 } });
    }
    let table = rows[0];

    // 1. Follow DB merged_into_table_id if set
    if (table.merged_into_table_id) {
      const { rows: masterRows } = await db.query(
        `SELECT t.*, a.name AS area_name, a.code AS area_code, a.surcharge_percent
         FROM tables t
         JOIN areas a ON a.id = t.area_id
         WHERE t.id = $1`,
        [table.merged_into_table_id]
      );
      if (masterRows.length > 0) table = masterRows[0];
    } else {
      // 2. Fallback: check saved 2D floor layout for mergedQrTokens
      const { rows: layoutRows } = await db.query(
        `SELECT value FROM system_settings WHERE key = 'FLOOR_LAYOUT_JSON'`
      );
      if (layoutRows.length > 0) {
        try {
          const layout = JSON.parse(layoutRows[0].value);
          const masterFloor = (layout.tables || []).find(
            (ft) => Array.isArray(ft.mergedQrTokens) && ft.mergedQrTokens.includes(token)
          );
          if (masterFloor?.qrToken) {
            const { rows: masterRows } = await db.query(
              `SELECT t.*, a.name AS area_name, a.code AS area_code, a.surcharge_percent
               FROM tables t
               JOIN areas a ON a.id = t.area_id
               WHERE t.qr_code_token = $1`,
              [masterFloor.qrToken]
            );
            if (masterRows.length > 0) table = masterRows[0];
          }
        } catch (_) {
          // ignore invalid layout json
        }
      }
    }

    req.table = table;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  JWT_SECRET,
  authenticateJWT,
  optionalJWT,
  requireRoles,
  resolveTableToken,
};

