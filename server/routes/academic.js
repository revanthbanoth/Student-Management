const express = require('express');
const { z } = require('zod');

const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Class = require('../models/Class');
const Student = require('../models/Student');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const attendanceSchema = z.object({
    student_id: z.string().trim().min(1),
    class_id: z.string().trim().min(1),
    date: z.string().trim().min(1),
    period: z.union([z.number().int().min(1).max(6), z.string().regex(/^[1-6]$/)]),
    status: z.enum(['Present', 'Absent'])
});

const markSchema = z.object({
    student_id: z.string().trim().min(1),
    subject: z.string().trim().min(1).max(100),
    score: z.number().min(0).max(1000),
    max_score: z.number().min(1).max(1000).optional(),
    exam_type: z.string().trim().min(1).max(100)
});

router.use(requireAuth);

// Record Attendance (Admin or assigned Teacher)
router.post('/attendance', requireRole('admin', 'teacher'), validateBody(attendanceSchema), async (req, res, next) => {
    try {
        const { student_id, class_id, date, period, status } = req.body;
        const periodNum = Number(period);

        const cls = await Class.findById(class_id);
        if (!cls) {
            return res.status(404).json({ message: 'Class not found' });
        }
        if (req.user.role === 'teacher' && String(cls.teacher_id) !== req.user.id) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        let attendance = await Attendance.findOne({ student_id, date });

        if (attendance) {
            if (!attendance.periods) {
                attendance.periods = {};
            }
            attendance.periods[`period${periodNum}`] = status;
            await attendance.save();
        } else {
            const periods = {};
            periods[`period${periodNum}`] = status;
            attendance = await Attendance.create({
                student_id,
                class_id,
                date,
                periods
            });
        }
        return res.json({ recorded: true });
    } catch (err) {
        return next(err);
    }
});

// View single student's attendance (Admin, Student self, or Teacher of student's class)
router.get('/attendance/:studentId', requireRole('admin', 'teacher', 'student'), async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own attendance.' });
        }
        if (req.user.role === 'teacher') {
            const student = await Student.findById(studentId);
            if (!student) return res.status(404).json({ message: 'Student not found' });
            const assigned = await Class.findOne({
                name: student.grade,
                section: student.section,
                teacher_id: req.user.id
            });
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }
        const attendance = await Attendance.find({ student_id: studentId }).sort({ date: -1 });
        return res.json(attendance);
    } catch (err) {
        return next(err);
    }
});

// View class attendance for a date (Admin or assigned Teacher)
router.get('/attendance/class/:classId/date/:date', requireRole('admin', 'teacher'), async (req, res, next) => {
    try {
        const { classId, date } = req.params;
        const cls = await Class.findById(classId);
        if (!cls) {
            return res.status(404).json({ message: 'Class not found' });
        }
        if (req.user.role === 'teacher' && String(cls.teacher_id) !== req.user.id) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        const attendance = await Attendance.find({ class_id: classId, date });
        return res.json(attendance);
    } catch (err) {
        return next(err);
    }
});

// Record Mark (Admin or Teacher of student's class)
router.post('/mark', requireRole('admin', 'teacher'), validateBody(markSchema), async (req, res, next) => {
    try {
        const { student_id, subject, score, max_score = 100, exam_type } = req.body;
        if (score > max_score) {
            return res.status(400).json({ message: 'Score cannot exceed max score.' });
        }
        if (req.user.role === 'teacher') {
            const student = await Student.findById(student_id);
            if (!student) return res.status(404).json({ message: 'Student not found' });
            const assigned = await Class.findOne({
                name: student.grade,
                section: student.section,
                teacher_id: req.user.id
            });
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }
        const newMark = await Mark.create({
            student_id,
            subject,
            score,
            max_score,
            exam_type
        });
        return res.status(201).json({ recorded: true, mark: newMark });
    } catch (err) {
        return next(err);
    }
});

// View Marks (Admin, Student self, or Teacher of student's class)
router.get('/marks/:studentId', requireRole('admin', 'teacher', 'student'), async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own marks.' });
        }
        if (req.user.role === 'teacher') {
            const student = await Student.findById(studentId);
            if (!student) return res.status(404).json({ message: 'Student not found' });
            const assigned = await Class.findOne({
                name: student.grade,
                section: student.section,
                teacher_id: req.user.id
            });
            if (!assigned) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }
        const marks = await Mark.find({ student_id: studentId });
        return res.json(marks);
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
