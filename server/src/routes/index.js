const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./auth.routes');
const ticketRoutes = require('./ticket.routes');
const userRoutes = require('./user.routes');
const dashboardRoutes = require('./dashboard.routes');
const ensureDatabase = require('../middleware/ensureDb');
const env = require('../config/env');

const router = express.Router();

router.get('/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: 'API is running',
    database: {
      connected: dbConnected,
      name: dbConnected ? mongoose.connection.name : null,
      state: mongoose.connection.readyState,
    },
    timestamp: new Date().toISOString(),
  });
});

if (env.NODE_ENV === 'development') {
  router.use('/dev', ensureDatabase, require('./dev.routes'));
}

router.use('/auth', ensureDatabase, authRoutes);
router.use('/tickets', ensureDatabase, ticketRoutes);
router.use('/users', ensureDatabase, userRoutes);
router.use('/dashboard', ensureDatabase, dashboardRoutes);

module.exports = router;
