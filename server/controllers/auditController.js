const AuditLog = require('../models/AuditLog');

const listAuditLogs = async (req, res, next) => {
    try {
        const limit = Math.min(Number(req.query.limit) || 50, 200);
        const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit);
        return res.json(logs);
    } catch (err) {
        return next(err);
    }
};

module.exports = { listAuditLogs };
