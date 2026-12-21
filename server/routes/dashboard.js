const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get('/stats', requireAuth, requireRole('admin'), dashboardController.getStats);

module.exports = router;
