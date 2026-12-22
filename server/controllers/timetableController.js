const Timetable = require('../models/Timetable');
const Class = require('../models/Class');
const Student = require('../models/Student');
const Notification = require('../models/Notification');
const { activeFilter, isTeacherAssignedToClass, resolveClassForStudent } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const DAY_ORDER = {
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6
};

const sortEntries = (entries) =>
    entries.sort((a, b) => {
        const dayDiff = (DAY_ORDER[a.dayOfWeek] || 99) - (DAY_ORDER[b.dayOfWeek] || 99);
        return dayDiff !== 0 ? dayDiff : (a.period || 0) - (b.period || 0);
    });

const createEntry = async (req, res, next) => {
    try {
        const { class_id, subject_id, dayOfWeek, period, startTime, endTime } = req.body;
        const teacher_id = req.user.role === 'teacher' ? req.user.id : req.body.teacher_id;

        const cls = await Class.findOne(activeFilter({ _id: class_id }));
        if (!cls) return res.status(404).json({ message: 'Class not found.' });

        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        const existing = await Timetable.findOne(activeFilter({ class_id, dayOfWeek, period }));
        if (existing) {
            existing.teacher_id = teacher_id;
            existing.subject_id = subject_id;
            existing.startTime = startTime;
            existing.endTime = endTime;
            await existing.save();
            await logAudit(req, { action: 'UPDATE', entityType: 'Timetable', entityId: existing._id, details: { class_id, dayOfWeek, period } });
            return res.status(200).json({ created: true, updated: true, entry: existing });
        }

        const entry = await Timetable.create({
            class_id,
            teacher_id,
            subject_id,
            dayOfWeek,
            period,
            startTime,
            endTime
        });
        await logAudit(req, { action: 'CREATE', entityType: 'Timetable', entityId: entry._id, details: { class_id, dayOfWeek, period } });
        return res.status(201).json({ created: true, entry });
    } catch (err) {
        return next(err);
    }
};

const publishClassTimetable = async (req, res, next) => {
    try {
        const { classId } = req.params;
        const cls = await Class.findOne(activeFilter({ _id: classId }));
        if (!cls) return res.status(404).json({ message: 'Class not found.' });

        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        const count = await Timetable.countDocuments(activeFilter({ class_id: cls._id }));
        if (count === 0) {
            return res.status(400).json({ message: 'Add at least one timetable period before sending to students.' });
        }

        await Notification.create({
            recipient_role: 'class-students',
            target_class_id: cls._id,
            message: `Class timetable has been updated for ${cls.name}-${cls.section} (${count} period${count === 1 ? '' : 's'}). Open the Timetable tab to view your schedule.`,
            type: 'info'
        });

        await logAudit(req, { action: 'PUBLISH', entityType: 'Timetable', entityId: cls._id, details: { periods: count } });
        return res.json({ sent: true, message: `Timetable sent to ${cls.name}-${cls.section} students.` });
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
            .populate('subject_id', 'name code');
        return res.json(sortEntries(entries));
    } catch (err) {
        return next(err);
    }
};

const getByClass = async (req, res, next) => {
    try {
        const entries = await Timetable.find(activeFilter({ class_id: req.params.classId }))
            .populate('teacher_id', 'username')
            .populate('subject_id', 'name code')
            .populate('class_id', 'name section');
        return res.json(sortEntries(entries));
    } catch (err) {
        return next(err);
    }
};

const getByStudent = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own timetable.' });
        }
        const student = await Student.findOne(activeFilter({ _id: studentId }));
        if (!student) return res.status(404).json({ message: 'Student not found.' });

        const cls = await resolveClassForStudent({
            class_id: student.class_id,
            grade: student.grade,
            section: student.section
        });
        if (!cls) return res.json([]);

        const entries = await Timetable.find(activeFilter({ class_id: cls._id }))
            .populate('teacher_id', 'username')
            .populate('subject_id', 'name code');
        return res.json(sortEntries(entries));
    } catch (err) {
        return next(err);
    }
};

const deleteEntry = async (req, res, next) => {
    try {
        const entry = await Timetable.findOne(activeFilter({ _id: req.params.id }));
        if (!entry) return res.status(404).json({ message: 'Timetable entry not found' });

        if (req.user.role === 'teacher') {
            const cls = await Class.findOne(activeFilter({ _id: entry.class_id }));
            const allowed = (String(entry.teacher_id) === req.user.id) || (cls && (await isTeacherAssignedToClass(req.user.id, cls)));
            if (!allowed) {
                return res.status(403).json({ message: 'You do not have permission to delete this entry.' });
            }
        }

        entry.isDeleted = true;
        entry.deletedAt = new Date();
        await entry.save();
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createEntry,
    publishClassTimetable,
    getByTeacher,
    getByClass,
    getByStudent,
    deleteEntry
};
