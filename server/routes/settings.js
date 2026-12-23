const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { schoolSettingsSchema } = require('../validators/schemas');
const settingsController = require('../controllers/settingsController');

const router = express.Router();

// Public non-sensitive school branding & aggregate counts (zero PII)
router.get('/public', settingsController.getPublicSummary);

router.use(requireAuth);

router.get('/', requireRole('admin', 'teacher', 'student'), settingsController.getSettings);
router.put('/', requireRole('admin'), validateBody(schoolSettingsSchema), settingsController.updateSettings);

module.exports = router;
