const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const db = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const floorRoutes = require('./routes/floor.routes');
const reservationRoutes = require('./routes/reservation.routes');
const sessionRoutes = require('./routes/session.routes');
const orderRoutes = require('./routes/order.routes');
const kdsRoutes = require('./routes/kds.routes');
const menuRoutes = require('./routes/menu.routes');
const serviceCallRoutes = require('./routes/serviceCall.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check endpoint (includes DB connectivity check)
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.status(200).json({
      status: 'OK',
      service: 'SmartRestaurant Backend API',
      database: 'CONNECTED',
      timestamp: new Date(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'DEGRADED',
      service: 'SmartRestaurant Backend API',
      database: 'DISCONNECTED',
      error: err.message,
      timestamp: new Date(),
    });
  }
});

// RESTful API v1 Routes (Mapped from docs/api/openapi.yaml)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', floorRoutes); // /areas, /tables, /tables/:id/status, /tables/:id/clean
app.use('/api/v1/reservations', reservationRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/kds', kdsRoutes);
app.use('/api/v1/menu', menuRoutes);
app.use('/api/v1/service-calls', serviceCallRoutes);
app.use('/api/v1', invoiceRoutes); // /invoices/*, /payments/webhook
app.use('/api/v1/admin', adminRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[API Error]:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500,
    },
  });
});

module.exports = app;
