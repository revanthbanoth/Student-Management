const mongoose = require('mongoose');

const MarkSchema = new mongoose.Schema({
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: String, required: true, trim: true },
    score: { type: Number, required: true },
    max_score: { type: Number, required: true, default: 100 },
    exam_type: { type: String, required: true, trim: true } // e.g., "Midterm", "Final"
}, { timestamps: true });

MarkSchema.index({ student_id: 1, subject: 1, exam_type: 1 }, { unique: true });

module.exports = mongoose.model('Mark', MarkSchema);
