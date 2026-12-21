const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const auditController = require('../controllers/auditController');

const router = express.Router();

router.get('/', requireAuth, requireRole('admin'), auditController.listAuditLogs);

module.exports = router;
