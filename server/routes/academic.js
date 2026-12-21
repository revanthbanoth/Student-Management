const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { attendanceSchema, markSchema } = require('../validators/schemas');
const academicController = require('../controllers/academicController');

const router = express.Router();
router.use(requireAuth);

router.post('/attendance', requireRole('admin', 'teacher'), validateBody(attendanceSchema), academicController.saveAttendance);
router.get('/attendance/:studentId', requireRole('admin', 'teacher', 'student'), academicController.getStudentAttendance);
router.get('/attendance/class/:classId/date/:date', requireRole('admin', 'teacher'), academicController.getClassAttendance);
router.post('/mark', requireRole('admin', 'teacher'), validateBody(markSchema), academicController.saveMark);
router.get('/marks/:studentId', requireRole('admin', 'teacher', 'student'), academicController.getStudentMarks);

module.exports = router;
