const Class = require('../models/Class');
const TeacherAssignment = require('../models/TeacherAssignment');
const Notification = require('../models/Notification');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const createClass = async (req, res, next) => {
    try {
        const { name, section, teacher_id } = req.body;
        const existingClass = await Class.findOne(activeFilter({ name, section }));
        if (existingClass) {
            return res.status(409).json({ message: 'Class/Section already exists assigned to a teacher.' });
        }

        const newClass = await Class.create({ name, section, teacher_id });

        try {
            await Notification.create({
                recipient_id: teacher_id,
                recipient_role: 'teacher',
                message: `Congratulations! You have been assigned as the Class In-Charge for Class ${name} - Section ${section}.`,
                type: 'alert'
            });
        } catch (notifErr) {
            console.error('Notification error:', notifErr.message);
        }

        await logAudit(req, {
            action: 'CREATE',
            entityType: 'Class',
            entityId: newClass._id,
            details: { name, section, teacher_id }
        });

        return res.status(201).json({ created: true, class: newClass });
    } catch (err) {
        return next(err);
    }
};

const listClasses = async (req, res, next) => {
    try {
        const classes = await Class.find(activeFilter()).populate('teacher_id', 'username');
        return res.json(classes);
    } catch (err) {
        return next(err);
    }
};

const listClassesByTeacher = async (req, res, next) => {
    try {
        if (req.user.role === 'teacher' && req.user.id !== req.params.id) {
            return res.status(403).json({ message: 'You can only view your own assigned classes.' });
        }
        const [directClasses, assignments] = await Promise.all([
            Class.find(activeFilter({ teacher_id: req.params.id })),
            TeacherAssignment.find(activeFilter({ teacher_id: req.params.id })).select('class_id')
        ]);
        const assignedIds = assignments.map((a) => a.class_id).filter(Boolean);
        const extraClasses = assignedIds.length > 0
            ? await Class.find(activeFilter({ _id: { $in: assignedIds } }))
            : [];

        const map = new Map();
        [...directClasses, ...extraClasses].forEach((c) => map.set(String(c._id), c));
        return res.json(Array.from(map.values()));
    } catch (err) {
        return next(err);
    }
};

const getClassById = async (req, res, next) => {
    try {
        const cls = await Class.findOne(activeFilter({ _id: req.params.id }));
        if (!cls) {
            return res.status(404).json({ message: 'Class not found' });
        }
        if (req.user.role === 'teacher' && String(cls.teacher_id) !== req.user.id) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        return res.json(cls);
    } catch (err) {
        return next(err);
    }
};

const deleteClass = async (req, res, next) => {
    try {
        const deleted = await Class.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        );
        if (!deleted) {
            return res.status(404).json({ message: 'Class not found' });
        }

        await logAudit(req, {
            action: 'DELETE',
            entityType: 'Class',
            entityId: deleted._id,
            details: { name: deleted.name, section: deleted.section, softDelete: true }
        });

        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createClass,
    listClasses,
    listClassesByTeacher,
    getClassById,
    deleteClass
};
