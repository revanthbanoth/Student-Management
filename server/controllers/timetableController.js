const Timetable = require('../models/Timetable');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const createEntry = async (req, res, next) => {
    try {
        const entry = await Timetable.create(req.body);
        await logAudit(req, { action: 'CREATE', entityType: 'Timetable', entityId: entry._id, details: req.body });
        return res.status(201).json({ created: true, entry });
    } catch (err) {
        return next(err);
    }
};

const getByTeacher = async (req, res, next) => {
    try {
        if (req.user.role === 'teacher' && req.user.id !== req.params.teacherId) {
            return res.status(403).json({ message: 'You can only view your own timetable.' });
        }
        const entries = await Timetable.find(activeFilter({ teacher_id: req.params.teacherId }))
            .populate('class_id', 'name section')
            .populate('subject_id', 'name code')
            .sort({ dayOfWeek: 1, period: 1 });
        return res.json(entries);
    } catch (err) {
        return next(err);
    }
};

const getByClass = async (req, res, next) => {
    try {
        const entries = await Timetable.find(activeFilter({ class_id: req.params.classId }))
            .populate('teacher_id', 'username')
            .populate('subject_id', 'name code')
            .sort({ dayOfWeek: 1, period: 1 });
        return res.json(entries);
    } catch (err) {
        return next(err);
    }
};

const deleteEntry = async (req, res, next) => {
    try {
        const deleted = await Timetable.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        );
        if (!deleted) return res.status(404).json({ message: 'Timetable entry not found' });
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = { createEntry, getByTeacher, getByClass, deleteEntry };
