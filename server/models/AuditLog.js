const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
    actor_id: { type: String, default: null },
    actor_role: { type: String, default: 'system' },
    actor_username: { type: String, default: 'system' },
    action: { type: String, required: true }, // e.g., CREATE, UPDATE, DELETE, RELEASE, BLOCK
    entityType: { type: String, required: true }, // e.g., Student, Teacher, Class, Exam
    entityId: { type: String, default: null },
    details: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ entityType: 1, entityId: 1 });

module.exports = mongoose.model('AuditLog', AuditLogSchema);
