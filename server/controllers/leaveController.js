const LeaveRequest = require('../models/LeaveRequest');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Notification = require('../models/Notification');
const { activeFilter, resolveClassForStudent, isTeacherAssignedToClass } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const createLeaveRequest = async (req, res, next) => {
    try {
        const { fromDate, toDate, reason } = req.body;
        if (new Date(toDate) < new Date(fromDate)) {
            return res.status(400).json({ message: 'End date cannot be before start date.' });
        }

        const student = await Student.findOne(activeFilter({ _id: req.user.id }));
        if (!student) return res.status(404).json({ message: 'Student not found' });

        const cls = await resolveClassForStudent({
            class_id: student.class_id,
            grade: student.grade,
            section: student.section
        });

        const leave = await LeaveRequest.create({
            student_id: student._id,
            class_id: cls ? cls._id : null,
            fromDate: new Date(fromDate),
            toDate: new Date(toDate),
            reason
        });

        if (cls?.teacher_id) {
            await Notification.create({
                recipient_role: 'teacher',
                recipient_id: cls.teacher_id,
                message: `Leave request from ${student.username} (${student.roll}): ${fromDate} to ${toDate}.`,
                type: 'alert'
            }).catch(() => {});
        }

        await logAudit(req, { action: 'CREATE', entityType: 'LeaveRequest', entityId: leave._id });
        return res.status(201).json({ created: true, leave });
    } catch (err) {
        return next(err);
    }
};

const getMyLeaveRequests = async (req, res, next) => {
    try {
        const list = await LeaveRequest.find({ student_id: req.user.id }).sort({ createdAt: -1 });
        return res.json(list);
    } catch (err) {
        return next(err);
    }
};

const getClassLeaveRequests = async (req, res, next) => {
    try {
        const cls = await Class.findOne(activeFilter({ _id: req.params.classId }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        const list = await LeaveRequest.find({ class_id: cls._id })
            .populate('student_id', 'username roll grade section')
            .sort({ createdAt: -1 });
        return res.json(list);
    } catch (err) {
        return next(err);
    }
};

const reviewLeaveRequest = async (req, res, next) => {
    try {
        const { status, reviewNote = '' } = req.body;
        const leave = await LeaveRequest.findById(req.params.id);
        if (!leave) return res.status(404).json({ message: 'Leave request not found' });

        if (req.user.role === 'teacher') {
            if (!leave.class_id) return res.status(403).json({ message: 'Leave request has no assigned class.' });
            const cls = await Class.findOne(activeFilter({ _id: leave.class_id }));
            if (!cls || !(await isTeacherAssignedToClass(req.user.id, cls))) {
                return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
            }
        }

        leave.status = status;
        leave.reviewNote = reviewNote;
        leave.reviewedBy = `${req.user.username} (${req.user.role})`;
        leave.reviewedAt = new Date();
        await leave.save();

        await Notification.create({
            recipient_role: 'student',
            recipient_id: leave.student_id,
            message: `Your leave request (${leave.fromDate.toISOString().slice(0, 10)} to ${leave.toDate.toISOString().slice(0, 10)}) was ${status}.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
            type: 'alert'
        }).catch(() => {});

        await logAudit(req, { action: 'REVIEW', entityType: 'LeaveRequest', entityId: leave._id, details: { status } });
        return res.json({ updated: true, leave });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    createLeaveRequest,
    getMyLeaveRequests,
    getClassLeaveRequests,
    reviewLeaveRequest
};
