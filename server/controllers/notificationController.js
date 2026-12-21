const Notification = require('../models/Notification');
const Student = require('../models/Student');
const { sendNotificationSchema } = require('../validators/schemas');
const { isTeacherAssignedToStudent, activeFilter } = require('../services/accessService');
const { uploadBufferToCloudinary, getSignedAttachmentUrl } = require('../utils/cloudinary');

const canAccessNotification = async (user, notification) => {
    if (user.role === 'admin') return true;
    if (user.role === 'teacher') {
        if (notification.recipient_role === 'all-teachers') return true;
        return notification.recipient_role === 'teacher' && String(notification.recipient_id) === user.id;
    }
    if (user.role === 'student') {
        if (notification.recipient_role === 'all-students') return true;
        if (notification.recipient_role === 'student' && String(notification.recipient_id) === user.id) return true;
        if (notification.recipient_role === 'grade-students') {
            const student = await Student.findOne(activeFilter({ _id: user.id }));
            return Boolean(student && student.grade === notification.target_grade);
        }
    }
    return false;
};

const sendNotification = async (req, res, next) => {
    try {
        const parsed = sendNotificationSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                message: parsed.error.issues.map((i) => `${i.path.join('.') || 'field'}: ${i.message}`).join(', ')
            });
        }

        const { recipient_role, recipient_id, message, type = 'info', target_grade } = parsed.data;

        if (req.user.role === 'teacher') {
            if (recipient_role !== 'student' || !recipient_id) {
                return res.status(403).json({ message: 'Teachers can only send notifications to students in their assigned classes.' });
            }
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, recipient_id);
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }

        let attachmentPublicId = null;
        let attachmentResourceType = null;
        let attachmentType = null;

        if (req.file) {
            const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
                mimetype: req.file.mimetype,
                originalname: req.file.originalname
            });
            attachmentPublicId = uploaded.publicId;
            attachmentResourceType = uploaded.resourceType;
            attachmentType = uploaded.attachmentType;
        }

        const newNotification = await Notification.create({
            recipient_role,
            recipient_id: recipient_id || null,
            message,
            type,
            target_grade: target_grade || null,
            attachmentPublicId,
            attachmentResourceType,
            attachmentType
        });

        const responseDoc = newNotification.toObject();
        responseDoc.attachmentUrl = attachmentPublicId
            ? `${req.protocol}://${req.get('host')}/notification/${newNotification._id}/attachment`
            : null;

        return res.status(201).json({ sent: true, notification: responseDoc });
    } catch (err) {
        return next(err);
    }
};

const getAttachment = async (req, res, next) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification || !notification.attachmentPublicId) {
            return res.status(404).json({ message: 'Attachment not found' });
        }
        const allowed = await canAccessNotification(req.user, notification);
        if (!allowed) {
            return res.status(403).json({ message: 'You do not have permission to view this attachment.' });
        }
        const signedUrl = getSignedAttachmentUrl(
            notification.attachmentPublicId,
            notification.attachmentResourceType || 'image'
        );
        return res.redirect(signedUrl);
    } catch (err) {
        return next(err);
    }
};

const getUserNotifications = async (req, res, next) => {
    try {
        const { role, userId } = req.params;
        if (req.user.role !== 'admin' && (req.user.role !== role || req.user.id !== userId)) {
            return res.status(403).json({ message: 'You can only view your own notifications.' });
        }

        const query = { $or: [{ recipient_id: userId, recipient_role: role }] };
        if (role === 'teacher') query.$or.push({ recipient_role: 'all-teachers' });
        if (role === 'student') {
            query.$or.push({ recipient_role: 'all-students' });
            const student = await Student.findOne(activeFilter({ _id: userId }));
            if (student) {
                query.$or.push({ recipient_role: 'grade-students', target_grade: student.grade });
            }
        }

        const notifications = await Notification.find(query).sort({ date: -1 });
        const result = notifications.map((n) => {
            const obj = n.toObject();
            if (obj.attachmentPublicId) {
                obj.attachmentUrl = `${req.protocol}://${req.get('host')}/notification/${obj._id}/attachment`;
            }
            return obj;
        });

        return res.json(result);
    } catch (err) {
        return next(err);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        const allowed = await canAccessNotification(req.user, notification);
        if (!allowed) {
            return res.status(403).json({ message: 'You do not have permission to update this notification.' });
        }
        notification.isRead = true;
        await notification.save();
        return res.json({ success: true });
    } catch (err) {
        return next(err);
    }
};

const deleteNotification = async (req, res, next) => {
    try {
        const deleted = await Notification.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    sendNotification,
    getAttachment,
    getUserNotifications,
    markAsRead,
    deleteNotification
};
