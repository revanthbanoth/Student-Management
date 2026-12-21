const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Class = require('../models/Class');
const {
    activeFilter,
    isTeacherAssignedToClass,
    isTeacherAssignedToStudent
} = require('../services/accessService');
const {
    recordAttendance,
    getClassAttendanceByDate,
    upsertMark
} = require('../services/academicService');
const { logAudit } = require('../services/auditService');

const saveAttendance = async (req, res, next) => {
    try {
        const { student_id, class_id, date, period, status } = req.body;
        const cls = await Class.findOne(activeFilter({ _id: class_id }));
        if (!cls) {
            return res.status(404).json({ message: 'Class not found' });
        }
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        await recordAttendance({ student_id, class_id, date, period, status });
        return res.json({ recorded: true });
    } catch (err) {
        return next(err);
    }
};

const getStudentAttendance = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own attendance.' });
        }
        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, studentId);
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }
        const attendance = await Attendance.find({ student_id: studentId }).sort({ date: -1 });
        return res.json(attendance);
    } catch (err) {
        return next(err);
    }
};

const getClassAttendance = async (req, res, next) => {
    try {
        const { classId, date } = req.params;
        const cls = await Class.findOne(activeFilter({ _id: classId }));
        if (!cls) {
            return res.status(404).json({ message: 'Class not found' });
        }
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        const attendance = await getClassAttendanceByDate(classId, date);
        return res.json(attendance);
    } catch (err) {
        return next(err);
    }
};

const saveMark = async (req, res, next) => {
    try {
        const { student_id, subject, score, max_score = 100, exam_type } = req.body;
        if (score > max_score) {
            return res.status(400).json({ message: 'Score cannot exceed max score.' });
        }
        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, student_id);
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }
        const mark = await upsertMark({ student_id, subject, score, max_score, exam_type });
        await logAudit(req, {
            action: 'UPSERT',
            entityType: 'Mark',
            entityId: mark._id,
            details: { student_id, subject, exam_type, score, max_score }
        });
        return res.status(200).json({ recorded: true, mark });
    } catch (err) {
        return next(err);
    }
};

const getStudentMarks = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own marks.' });
        }
        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, studentId);
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }
        const marks = await Mark.find({ student_id: studentId });
        return res.json(marks);
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    saveAttendance,
    getStudentAttendance,
    getClassAttendance,
    saveMark,
    getStudentMarks
};
