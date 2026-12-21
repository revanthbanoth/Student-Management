const express = require('express');
const { z } = require('zod');

const Exam = require('../models/Exam');
const Notification = require('../models/Notification');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const createExamSchema = z.object({
    title: z.string().trim().min(1).max(150),
    description: z.string().max(2000).optional(),
    startDate: z.string().trim().min(1),
    endDate: z.string().trim().min(1),
    timetable: z.array(z.object({
        subject: z.string().trim().min(1),
        date: z.string().trim().min(1),
        time: z.string().trim().min(1)
    })).default([])
});

const blockSchema = z.object({
    studentId: z.string().trim().min(1),
    action: z.enum(['block', 'unblock'])
});

router.use(requireAuth);

// Admin only: create exam schedule and notify everyone
router.post('/create', requireRole('admin'), validateBody(createExamSchema), async (req, res, next) => {
    try {
        const { title, description = '', startDate, endDate, timetable } = req.body;

        const newExam = await Exam.create({
            title,
            description,
            startDate,
            endDate,
            timetable
        });

        await Notification.insertMany([
            {
                recipient_role: 'all-students',
                message: `Exam dates have been released: ${title}. Check the Examination Cell for details.`,
                type: 'exam',
                date: new Date()
            },
            {
                recipient_role: 'all-teachers',
                message: `Exam dates have been released: ${title}.`,
                type: 'exam',
                date: new Date()
            }
        ]);

        return res.status(201).json({ success: true, exam: newExam });
    } catch (err) {
        return next(err);
    }
});

// All authenticated roles: view exams
router.get('/all', requireRole('admin', 'teacher', 'student'), async (req, res, next) => {
    try {
        const exams = await Exam.find().sort({ createdAt: -1 });
        return res.json(exams);
    } catch (err) {
        return next(err);
    }
});

// Hall Ticket for a specific student (enforces own ID for students + release & block status)
router.get('/hallticket/:examId/student/:studentId', requireRole('admin', 'student'), async (req, res, next) => {
    try {
        const { examId, studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own hall ticket.' });
        }
        const exam = await Exam.findById(examId);
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }
        if (!exam.isReleased) {
            return res.status(403).json({ message: 'Hall ticket has not been released yet.' });
        }
        const isBlocked = exam.blockedCandidates.some((id) => id.toString() === studentId);
        if (isBlocked) {
            return res.status(403).json({ message: 'Hall ticket access is blocked. Please contact the admin.' });
        }
        return res.json({ exam });
    } catch (err) {
        return next(err);
    }
});

// Admin only: release hall ticket
router.put('/release/:id', requireRole('admin'), async (req, res, next) => {
    try {
        const exam = await Exam.findByIdAndUpdate(req.params.id, { isReleased: true }, { new: true });
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }
        return res.json({ success: true, message: 'Hall ticket released' });
    } catch (err) {
        return next(err);
    }
});

// Admin only: block/unblock a student from hall ticket
router.put('/block/:id', requireRole('admin'), validateBody(blockSchema), async (req, res, next) => {
    try {
        const { studentId, action } = req.body;
        const exam = await Exam.findById(req.params.id);
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        if (action === 'block') {
            if (!exam.blockedCandidates.some((id) => id.toString() === studentId)) {
                exam.blockedCandidates.push(studentId);
            }
        } else {
            exam.blockedCandidates = exam.blockedCandidates.filter((id) => id.toString() !== studentId);
        }

        await exam.save();
        return res.json({ success: true, blockedCandidates: exam.blockedCandidates });
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
