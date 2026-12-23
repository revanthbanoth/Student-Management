const SchoolSettings = require('../models/SchoolSettings');
const AcademicYear = require('../models/AcademicYear');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

// Safe public metadata only — zero personal/student/teacher records exposed
const getPublicSummary = async (req, res, next) => {
    try {
        const [settings, currentYear, students, teachers, classes] = await Promise.all([
            SchoolSettings.findOne({ key: 'default' }).select('schoolName subtitle address logoUrl').lean(),
            AcademicYear.findOne(activeFilter({ isCurrent: true })).select('name').lean(),
            Student.countDocuments(activeFilter()),
            Teacher.countDocuments(activeFilter()),
            Class.countDocuments(activeFilter())
        ]);
        return res.json({
            schoolName: settings?.schoolName || null,
            subtitle: settings?.subtitle || null,
            address: settings?.address || null,
            logoUrl: settings?.logoUrl || '',
            academicYear: currentYear?.name || null,
            counts: { students, teachers, classes }
        });
    } catch (err) {
        return next(err);
    }
};

const getSettings = async (req, res, next) => {
    try {
        let settings = await SchoolSettings.findOne({ key: 'default' });
        if (!settings) {
            settings = await SchoolSettings.create({ key: 'default' });
        }
        return res.json(settings);
    } catch (err) {
        return next(err);
    }
};

const updateSettings = async (req, res, next) => {
    try {
        const { schoolName, subtitle, address, logoUrl, examCentre } = req.body;
        const settings = await SchoolSettings.findOneAndUpdate(
            { key: 'default' },
            { $set: { schoolName, subtitle, address, logoUrl, examCentre } },
            { upsert: true, new: true, runValidators: true }
        );
        await logAudit(req, { action: 'UPDATE', entityType: 'SchoolSettings', entityId: settings._id });
        return res.json({ updated: true, settings });
    } catch (err) {
        return next(err);
    }
};

module.exports = { getPublicSummary, getSettings, updateSettings };
