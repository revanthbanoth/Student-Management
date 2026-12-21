const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema({
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    class_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', default: null },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    reviewedBy: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
    reviewNote: { type: String, default: '' }
}, { timestamps: true });

LeaveRequestSchema.index({ student_id: 1, createdAt: -1 });
LeaveRequestSchema.index({ class_id: 1, status: 1 });

module.exports = mongoose.model('LeaveRequest', LeaveRequestSchema);
