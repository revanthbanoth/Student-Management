const SchoolSettings = require('../models/SchoolSettings');
const { logAudit } = require('../services/auditService');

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

module.exports = { getSettings, updateSettings };
