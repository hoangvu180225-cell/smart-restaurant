const express = require('express');
const db = require('../config/db');
const { authenticateJWT, requireRoles } = require('../middlewares/auth');
const { emitEvent } = require('../sockets/socketGateway');

const router = express.Router();

// GET /api/v1/menu
router.get('/', async (req, res, next) => {
  try {
    const { rows: categories } = await db.query(
      'SELECT * FROM menu_categories WHERE is_active = TRUE ORDER BY display_order ASC'
    );
    const { rows: items } = await db.query(
      `SELECT mi.*, mc.name AS category_name, mc.slug AS category_slug
       FROM menu_items mi
       JOIN menu_categories mc ON mc.id = mi.category_id
       ORDER BY mc.display_order ASC, mi.id ASC`
    );
    res.json({ categories, items });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/menu/categories
router.post('/categories', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: { message: 'Category name is required', status: 400 } });
    }
    const cleanName = name.trim();
    const slug = cleanName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `cat-${Date.now()}`;
    const { rows } = await db.query(
      `INSERT INTO menu_categories (name, slug, display_order)
       VALUES ($1, $2, (SELECT COALESCE(MAX(display_order), 0) + 1 FROM menu_categories))
       RETURNING *`,
      [cleanName, slug]
    );
    res.status(201).json({ category: rows[0] });
    emitEvent('menu', 'menu_updated', { type: 'CATEGORY_ADDED' });
    emitEvent('staff', 'menu_updated', { type: 'CATEGORY_ADDED' });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: { message: 'Category already exists', status: 409 } });
    }
    next(err);
  }
});

// POST /api/v1/menu/items
router.post('/items', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { category_id, name, description, price, image_url, station, prep_time_minutes } = req.body;
    if (!category_id || !name || price === undefined || !station) {
      return res.status(400).json({ error: { message: 'category_id, name, price, station are required', status: 400 } });
    }
    const { rows } = await db.query(
      `INSERT INTO menu_items (category_id, name, description, price, image_url, station, prep_time_minutes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [category_id, name, description || null, price, image_url || null, station, prep_time_minutes || 15]
    );
    emitEvent('menu', 'menu_updated', { type: 'ITEM_ADDED', item: rows[0] });
    emitEvent('staff', 'menu_updated', { type: 'ITEM_ADDED', item: rows[0] });
    res.status(201).json({ item: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/menu/items/:id
router.put('/items/:id', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { category_id, name, description, price, image_url, station, prep_time_minutes, is_available } = req.body;
    const { rows } = await db.query(
      `UPDATE menu_items
       SET category_id = COALESCE($1, category_id),
           name = COALESCE($2, name),
           description = COALESCE($3, description),
           price = COALESCE($4, price),
           image_url = COALESCE($5, image_url),
           station = COALESCE($6, station),
           prep_time_minutes = COALESCE($7, prep_time_minutes),
           is_available = COALESCE($8, is_available)
       WHERE id = $9
       RETURNING *`,
      [category_id, name, description, price, image_url, station, prep_time_minutes, is_available, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Menu item not found', status: 404 } });
    }
    emitEvent('menu', 'menu_updated', { type: 'ITEM_UPDATED', item: rows[0] });
    emitEvent('staff', 'menu_updated', { type: 'ITEM_UPDATED', item: rows[0] });
    res.json({ item: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/menu/items/:id/availability (Chef 1-tap out-of-stock toggle)
router.patch(
  '/items/:id/availability',
  authenticateJWT,
  requireRoles('ADMIN', 'MANAGER', 'CHEF'),
  async (req, res, next) => {
    try {
      const { is_available } = req.body;
      if (typeof is_available !== 'boolean') {
        return res.status(400).json({ error: { message: 'is_available boolean is required', status: 400 } });
      }
      const { rows } = await db.query(
        'UPDATE menu_items SET is_available = $1 WHERE id = $2 RETURNING *',
        [is_available, req.params.id]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: { message: 'Menu item not found', status: 404 } });
      }
      emitEvent('menu', 'menu_availability_changed', rows[0]);
      emitEvent('staff', 'menu_availability_changed', rows[0]);
      res.json({ item: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/menu/items/:id
router.delete('/items/:id', authenticateJWT, requireRoles('ADMIN', 'MANAGER'), async (req, res, next) => {
  try {
    const { rows } = await db.query('DELETE FROM menu_items WHERE id = $1 RETURNING *', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'Menu item not found', status: 404 } });
    }
    emitEvent('menu', 'menu_updated', { type: 'ITEM_DELETED', id: req.params.id });
    emitEvent('staff', 'menu_updated', { type: 'ITEM_DELETED', id: req.params.id });
    res.json({ deleted: rows[0] });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(409).json({
        error: { message: 'Món ăn đã có trong lịch sử đơn hàng, hãy chuyển sang Tạm hết thay vì xóa', status: 409 },
      });
    }
    next(err);
  }
});

module.exports = router;

