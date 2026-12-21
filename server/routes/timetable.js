const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { timetableSchema } = require('../validators/schemas');
const timetableController = require('../controllers/timetableController');

const router = express.Router();
router.use(requireAuth);

router.post('/', requireRole('admin'), validateBody(timetableSchema), timetableController.createEntry);
router.get('/teacher/:teacherId', requireRole('admin', 'teacher'), timetableController.getByTeacher);
router.get('/class/:classId', requireRole('admin', 'teacher', 'student'), timetableController.getByClass);
router.delete('/:id', requireRole('admin'), timetableController.deleteEntry);

module.exports = router;
