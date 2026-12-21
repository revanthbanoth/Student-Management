const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { assignmentSchema } = require('../validators/schemas');
const assignmentController = require('../controllers/assignmentController');

const router = express.Router();
router.use(requireAuth);

router.get('/', requireRole('admin', 'teacher'), assignmentController.listAssignments);
router.post('/', requireRole('admin'), validateBody(assignmentSchema), assignmentController.createAssignment);
router.delete('/:id', requireRole('admin'), assignmentController.deleteAssignment);

module.exports = router;
