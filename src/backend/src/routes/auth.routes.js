const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { authenticateJWT, JWT_SECRET } = require('../middlewares/auth');

const router = express.Router();

// POST /api/v1/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: { message: 'username and password are required', status: 400 } });
    }

    const { rows } = await db.query(
      'SELECT id, branch_id, username, password_hash, full_name, phone, role, is_active FROM users WHERE username = $1',
      [username]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: { message: 'Invalid credentials', status: 401 } });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({ error: { message: 'Account is disabled', status: 403 } });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: { message: 'Invalid credentials', status: 401 } });
    }

    const payload = {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      branch_id: user.branch_id,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '24h' });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        phone: user.phone,
        role: user.role,
        branch_id: user.branch_id,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/auth/me
router.get('/me', authenticateJWT, async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT id, branch_id, username, full_name, phone, role, is_active, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: { message: 'User not found', status: 404 } });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

