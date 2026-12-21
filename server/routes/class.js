const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { createClassSchema } = require('../validators/schemas');
const classController = require('../controllers/classController');

const router = express.Router();
router.use(requireAuth);

router.post('/create', requireRole('admin'), validateBody(createClassSchema), classController.createClass);
router.get('/classes', requireRole('admin'), classController.listClasses);
router.get('/class/teacher/:id', requireRole('admin', 'teacher'), classController.listClassesByTeacher);
router.get('/class/:id', requireRole('admin', 'teacher'), classController.getClassById);
router.delete('/class/:id', requireRole('admin'), classController.deleteClass);

module.exports = router;
