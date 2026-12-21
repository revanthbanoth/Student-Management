const AcademicYear = require('../models/AcademicYear');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const listAcademicYears = async (req, res, next) => {
    try {
        const years = await AcademicYear.find(activeFilter()).sort({ startDate: -1 });
        return res.json(years);
    } catch (err) {
        return next(err);
    }
};

const createAcademicYear = async (req, res, next) => {
    try {
        const { name, startDate, endDate, isCurrent = false } = req.body;
        if (isCurrent) {
            await AcademicYear.updateMany(activeFilter(), { isCurrent: false });
        }
        const year = await AcademicYear.create({
            name,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            isCurrent
        });
        await logAudit(req, { action: 'CREATE', entityType: 'AcademicYear', entityId: year._id, details: { name, isCurrent } });
        return res.status(201).json({ created: true, academicYear: year });
    } catch (err) {
        return next(err);
    }
};

const setCurrentAcademicYear = async (req, res, next) => {
    try {
        const target = await AcademicYear.findOne(activeFilter({ _id: req.params.id }));
        if (!target) {
            return res.status(404).json({ message: 'Academic year not found' });
        }
        await AcademicYear.updateMany(activeFilter(), { isCurrent: false });
        target.isCurrent = true;
        await target.save();
        await logAudit(req, { action: 'SET_CURRENT', entityType: 'AcademicYear', entityId: target._id, details: { name: target.name } });
        return res.json({ updated: true, academicYear: target });
    } catch (err) {
        return next(err);
    }
};

const deleteAcademicYear = async (req, res, next) => {
    try {
        const deleted = await AcademicYear.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date(), isCurrent: false },
            { new: true }
        );
        if (!deleted) {
            return res.status(404).json({ message: 'Academic year not found' });
        }
        await logAudit(req, { action: 'DELETE', entityType: 'AcademicYear', entityId: deleted._id, details: { name: deleted.name, softDelete: true } });
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listAcademicYears,
    createAcademicYear,
    setCurrentAcademicYear,
    deleteAcademicYear
};
