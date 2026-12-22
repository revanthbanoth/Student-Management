const Homework = require('../models/Homework');
const Class = require('../models/Class');
const Student = require('../models/Student');
const { homeworkSchema } = require('../validators/schemas');
const { activeFilter, isTeacherAssignedToClass, resolveClassForStudent } = require('../services/accessService');
const { uploadBufferToCloudinary, getSignedAttachmentUrl } = require('../utils/cloudinary');
const { logAudit } = require('../services/auditService');

const createHomework = async (req, res, next) => {
    try {
        const parsed = homeworkSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({
                message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(', ')
            });
        }

        const { class_id, subject = '', title, description = '', dueDate } = parsed.data;
        const cls = await Class.findOne(activeFilter({ _id: class_id }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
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

        const hw = await Homework.create({
            class_id,
            teacher_id: req.user.id,
            subject,
            title,
            description,
            dueDate: new Date(dueDate),
            attachmentPublicId,
            attachmentResourceType,
            attachmentType
        });

        await logAudit(req, { action: 'CREATE', entityType: 'Homework', entityId: hw._id, details: { class_id, title } });

        const obj = hw.toObject();
        if (obj.attachmentPublicId) {
            obj.attachmentUrl = `${req.protocol}://${req.get('host')}/homework/${obj._id}/attachment`;
        }
        return res.status(201).json({ created: true, homework: obj });
    } catch (err) {
        return next(err);
    }
};

const listClassHomework = async (req, res, next) => {
    try {
        const cls = await Class.findOne(activeFilter({ _id: req.params.classId }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        const docs = await Homework.find(activeFilter({ class_id: cls._id }))
            .populate('teacher_id', 'username')
            .sort({ dueDate: -1 });
        const result = docs.map((d) => {
            const obj = d.toObject();
            if (obj.attachmentPublicId) {
                obj.attachmentUrl = `${req.protocol}://${req.get('host')}/homework/${obj._id}/attachment`;
            }
            return obj;
        });
        return res.json(result);
    } catch (err) {
        return next(err);
    }
};

const listStudentHomework = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own homework.' });
        }
        const student = await Student.findOne(activeFilter({ _id: studentId }));
        if (!student) return res.status(404).json({ message: 'Student not found' });

        let classId = student.class_id;
        if (!classId && student.grade && student.section) {
            const cls = await resolveClassForStudent({ grade: student.grade, section: student.section });
            classId = cls?._id;
        }
        if (!classId) return res.json([]);

        const docs = await Homework.find(activeFilter({ class_id: classId }))
            .populate('teacher_id', 'username')
            .sort({ dueDate: -1 });
        const result = docs.map((d) => {
            const obj = d.toObject();
            if (obj.attachmentPublicId) {
                obj.attachmentUrl = `${req.protocol}://${req.get('host')}/homework/${obj._id}/attachment`;
            }
            return obj;
        });
        return res.json(result);
    } catch (err) {
        return next(err);
    }
};

const getHomeworkAttachment = async (req, res, next) => {
    try {
        const hw = await Homework.findOne(activeFilter({ _id: req.params.id }));
        if (!hw || !hw.attachmentPublicId) return res.status(404).json({ message: 'Attachment not found' });
        const signedUrl = getSignedAttachmentUrl(hw.attachmentPublicId, hw.attachmentResourceType || 'image');
        return res.redirect(signedUrl);
    } catch (err) {
        return next(err);
    }
};

const deleteHomework = async (req, res, next) => {
    try {
        const hw = await Homework.findOne(activeFilter({ _id: req.params.id }));
        if (!hw) return res.status(404).json({ message: 'Homework not found' });
        if (req.user.role === 'teacher' && String(hw.teacher_id) !== req.user.id) {
            return res.status(403).json({ message: 'You can only remove your own homework.' });
        }
        hw.isDeleted = true;
        hw.deletedAt = new Date();
        await hw.save();
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createHomework,
    listClassHomework,
    listStudentHomework,
    getHomeworkAttachment,
    deleteHomework
};
