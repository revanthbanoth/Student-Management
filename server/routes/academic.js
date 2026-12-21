const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { attendanceSchema, bulkAttendanceSchema, markSchema, bulkMarksSchema } = require('../validators/schemas');
const academicController = require('../controllers/academicController');

const router = express.Router();
router.use(requireAuth);

router.post('/attendance', requireRole('admin', 'teacher'), validateBody(attendanceSchema), academicController.saveAttendance);
router.post('/attendance/bulk', requireRole('admin', 'teacher'), validateBody(bulkAttendanceSchema), academicController.saveBulkAttendance);
router.get('/attendance/:studentId/summary', requireRole('admin', 'teacher', 'student'), academicController.getStudentAttendanceSummary);
router.get('/attendance/:studentId', requireRole('admin', 'teacher', 'student'), academicController.getStudentAttendance);
router.get('/attendance/class/:classId/date/:date', requireRole('admin', 'teacher'), academicController.getClassAttendance);
router.post('/mark', requireRole('admin', 'teacher'), validateBody(markSchema), academicController.saveMark);
router.post('/marks/bulk', requireRole('admin', 'teacher'), validateBody(bulkMarksSchema), academicController.saveBulkMarks);
router.get('/marks/:studentId', requireRole('admin', 'teacher', 'student'), academicController.getStudentMarks);
router.get('/class/:classId/analytics', requireRole('admin', 'teacher'), academicController.getClassAnalytics);

module.exports = router;
