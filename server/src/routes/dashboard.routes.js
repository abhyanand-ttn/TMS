const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/stats', authorize('agent', 'admin'), dashboardController.getStats);

module.exports = router;
