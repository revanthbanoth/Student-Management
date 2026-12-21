const Exam = require('../models/Exam');
const Notification = require('../models/Notification');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const createExam = async (req, res, next) => {
    try {
        const { title, description = '', startDate, endDate, timetable } = req.body;
        const newExam = await Exam.create({ title, description, startDate, endDate, timetable });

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

        await logAudit(req, {
            action: 'CREATE',
            entityType: 'Exam',
            entityId: newExam._id,
            details: { title }
        });

        return res.status(201).json({ success: true, exam: newExam });
    } catch (err) {
        return next(err);
    }
};

const listExams = async (req, res, next) => {
    try {
        const exams = await Exam.find(activeFilter()).sort({ createdAt: -1 });
        return res.json(exams);
    } catch (err) {
        return next(err);
    }
};

const getHallTicket = async (req, res, next) => {
    try {
        const { examId, studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own hall ticket.' });
        }
        const exam = await Exam.findOne(activeFilter({ _id: examId }));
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
};

const releaseHallTicket = async (req, res, next) => {
    try {
        const exam = await Exam.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isReleased: true },
            { new: true }
        );
        if (!exam) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        await logAudit(req, {
            action: 'RELEASE',
            entityType: 'Exam',
            entityId: exam._id,
            details: { title: exam.title }
        });

        return res.json({ success: true, message: 'Hall ticket released' });
    } catch (err) {
        return next(err);
    }
};

const toggleBlockStudent = async (req, res, next) => {
    try {
        const { studentId, action } = req.body;
        const exam = await Exam.findOne(activeFilter({ _id: req.params.id }));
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

        await logAudit(req, {
            action: action === 'block' ? 'BLOCK' : 'UNBLOCK',
            entityType: 'Exam',
            entityId: exam._id,
            details: { studentId, title: exam.title }
        });

        return res.json({ success: true, blockedCandidates: exam.blockedCandidates });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createExam,
    listExams,
    getHallTicket,
    releaseHallTicket,
    toggleBlockStudent
};
