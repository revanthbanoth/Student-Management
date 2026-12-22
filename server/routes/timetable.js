const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { timetableSchema } = require('../validators/schemas');
const timetableController = require('../controllers/timetableController');

const router = express.Router();
router.use(requireAuth);

router.post('/', requireRole('admin', 'teacher'), validateBody(timetableSchema), timetableController.createEntry);
router.post('/class/:classId/publish', requireRole('admin', 'teacher'), timetableController.publishClassTimetable);
router.get('/teacher/:teacherId', requireRole('admin', 'teacher'), timetableController.getByTeacher);
router.get('/class/:classId', requireRole('admin', 'teacher', 'student'), timetableController.getByClass);
router.get('/student/:studentId', requireRole('admin', 'teacher', 'student'), timetableController.getByStudent);
router.delete('/:id', requireRole('admin', 'teacher'), timetableController.deleteEntry);

module.exports = router;
