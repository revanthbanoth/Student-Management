const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const notificationController = require('../controllers/notificationController');

const router = express.Router();
router.use(requireAuth);

router.post('/send', requireRole('admin', 'teacher'), upload.single('attachment'), notificationController.sendNotification);
router.get('/:id/attachment', requireRole('admin', 'teacher', 'student'), notificationController.getAttachment);
router.get('/user/:role/:userId', requireRole('admin', 'teacher', 'student'), notificationController.getUserNotifications);
router.put('/read/:id', requireRole('admin', 'teacher', 'student'), notificationController.markAsRead);
router.delete('/:id', requireRole('admin'), notificationController.deleteNotification);

module.exports = router;
