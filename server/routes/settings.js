const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { schoolSettingsSchema } = require('../validators/schemas');
const settingsController = require('../controllers/settingsController');

const router = express.Router();
router.use(requireAuth);

router.get('/', requireRole('admin', 'teacher', 'student'), settingsController.getSettings);
router.put('/', requireRole('admin'), validateBody(schoolSettingsSchema), settingsController.updateSettings);

module.exports = router;
