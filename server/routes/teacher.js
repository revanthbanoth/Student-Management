const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { registerTeacherSchema, updateTeacherSchema, resetPasswordSchema } = require('../validators/schemas');
const teacherController = require('../controllers/teacherController');

const router = express.Router();
router.use(requireAuth);

router.post('/register', requireRole('admin'), validateBody(registerTeacherSchema), teacherController.registerTeacher);
router.get('/teachers', requireRole('admin'), teacherController.listTeachers);
router.get('/teacher/:id', requireRole('admin', 'teacher'), teacherController.getTeacherById);
router.put('/teacher/:id/reset-password', requireRole('admin'), validateBody(resetPasswordSchema), teacherController.resetTeacherPassword);
router.put('/teacher/:id', requireRole('admin'), validateBody(updateTeacherSchema), teacherController.updateTeacher);
router.delete('/teacher/:id', requireRole('admin'), teacherController.deleteTeacher);

module.exports = router;
