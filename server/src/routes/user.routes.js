const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/agents', authorize('agent', 'admin'), userController.getAgents);

module.exports = router;
