const AuditLog = require('../models/AuditLog');

const logAudit = async (req, { action, entityType, entityId = null, details = {} }) => {
    try {
        await AuditLog.create({
            actor_id: req?.user?.id || null,
            actor_role: req?.user?.role || 'system',
            actor_username: req?.user?.username || 'system',
            action,
            entityType,
            entityId: entityId ? String(entityId) : null,
            details
        });
    } catch (err) {
        console.error('Audit log error:', err.message);
    }
};

module.exports = { logAudit };
