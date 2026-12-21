const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { subjectSchema } = require('../validators/schemas');
const subjectController = require('../controllers/subjectController');

const router = express.Router();
router.use(requireAuth);

router.get('/', requireRole('admin', 'teacher', 'student'), subjectController.listSubjects);
router.post('/', requireRole('admin'), validateBody(subjectSchema), subjectController.createSubject);
router.put('/:id', requireRole('admin'), validateBody(subjectSchema), subjectController.updateSubject);
router.delete('/:id', requireRole('admin'), subjectController.deleteSubject);

module.exports = router;
