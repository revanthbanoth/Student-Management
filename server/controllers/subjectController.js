const Subject = require('../models/Subject');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const listSubjects = async (req, res, next) => {
    try {
        const subjects = await Subject.find(activeFilter()).sort({ name: 1 });
        return res.json(subjects);
    } catch (err) {
        return next(err);
    }
};

const createSubject = async (req, res, next) => {
    try {
        const { name, code, description = '' } = req.body;
        const subject = await Subject.create({ name, code: code.toUpperCase(), description });
        await logAudit(req, { action: 'CREATE', entityType: 'Subject', entityId: subject._id, details: { name, code: subject.code } });
        return res.status(201).json({ created: true, subject });
    } catch (err) {
        return next(err);
    }
};

const updateSubject = async (req, res, next) => {
    try {
        const { name, code, description = '' } = req.body;
        const subject = await Subject.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { name, code: code.toUpperCase(), description },
            { new: true, runValidators: true }
        );
        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }
        await logAudit(req, { action: 'UPDATE', entityType: 'Subject', entityId: subject._id, details: { name, code: subject.code } });
        return res.json({ updated: true, subject });
    } catch (err) {
        return next(err);
    }
};

const deleteSubject = async (req, res, next) => {
    try {
        const deleted = await Subject.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        );
        if (!deleted) {
            return res.status(404).json({ message: 'Subject not found' });
        }
        await logAudit(req, { action: 'DELETE', entityType: 'Subject', entityId: deleted._id, details: { code: deleted.code, softDelete: true } });
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listSubjects,
    createSubject,
    updateSubject,
    deleteSubject
};
