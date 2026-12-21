const TeacherAssignment = require('../models/TeacherAssignment');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const listAssignments = async (req, res, next) => {
    try {
        const filter = activeFilter();
        if (req.user.role === 'teacher') {
            filter.teacher_id = req.user.id;
        }
        const assignments = await TeacherAssignment.find(filter)
            .populate('teacher_id', 'username email subject')
            .populate('class_id', 'name section')
            .populate('subject_id', 'name code')
            .populate('academicYear_id', 'name isCurrent');
        return res.json(assignments);
    } catch (err) {
        return next(err);
    }
};

const createAssignment = async (req, res, next) => {
    try {
        const assignment = await TeacherAssignment.create(req.body);
        await logAudit(req, { action: 'CREATE', entityType: 'TeacherAssignment', entityId: assignment._id, details: req.body });
        return res.status(201).json({ created: true, assignment });
    } catch (err) {
        return next(err);
    }
};

const deleteAssignment = async (req, res, next) => {
    try {
        const deleted = await TeacherAssignment.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        );
        if (!deleted) {
            return res.status(404).json({ message: 'Assignment not found' });
        }
        await logAudit(req, { action: 'DELETE', entityType: 'TeacherAssignment', entityId: deleted._id, details: { softDelete: true } });
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listAssignments,
    createAssignment,
    deleteAssignment
};
