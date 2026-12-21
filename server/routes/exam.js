const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { createExamSchema, blockSchema } = require('../validators/schemas');
const examController = require('../controllers/examController');

const router = express.Router();
router.use(requireAuth);

router.post('/create', requireRole('admin'), validateBody(createExamSchema), examController.createExam);
router.get('/all', requireRole('admin', 'teacher', 'student'), examController.listExams);
router.get('/hallticket/:examId/student/:studentId', requireRole('admin', 'student'), examController.getHallTicket);
router.put('/release/:id', requireRole('admin'), examController.releaseHallTicket);
router.put('/block/:id', requireRole('admin'), validateBody(blockSchema), examController.toggleBlockStudent);

module.exports = router;
