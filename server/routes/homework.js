const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const homeworkController = require('../controllers/homeworkController');

const router = express.Router();
router.use(requireAuth);

router.post('/', requireRole('admin', 'teacher'), upload.single('attachment'), homeworkController.createHomework);
router.get('/class/:classId', requireRole('admin', 'teacher'), homeworkController.listClassHomework);
router.get('/student/:studentId', requireRole('admin', 'student'), homeworkController.listStudentHomework);
router.get('/:id/attachment', requireRole('admin', 'teacher', 'student'), homeworkController.getHomeworkAttachment);
router.delete('/:id', requireRole('admin', 'teacher'), homeworkController.deleteHomework);

module.exports = router;
