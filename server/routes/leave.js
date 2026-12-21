const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { leaveRequestSchema, reviewLeaveSchema } = require('../validators/schemas');
const leaveController = require('../controllers/leaveController');

const router = express.Router();
router.use(requireAuth);

router.post('/', requireRole('student'), validateBody(leaveRequestSchema), leaveController.createLeaveRequest);
router.get('/mine', requireRole('student'), leaveController.getMyLeaveRequests);
router.get('/class/:classId', requireRole('admin', 'teacher'), leaveController.getClassLeaveRequests);
router.put('/:id/review', requireRole('admin', 'teacher'), validateBody(reviewLeaveSchema), leaveController.reviewLeaveRequest);

module.exports = router;
