const mongoose = require('mongoose');

const ClassSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true }, // e.g., "Grade 10" or "10"
    section: { type: String, required: true, trim: true }, // e.g., "A"
    teacher_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true }, // Class Teacher
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });

ClassSchema.index(
    { name: 1, section: 1 },
    { unique: true, partialFilterExpression: { isDeleted: false } }
);

module.exports = mongoose.model('Class', ClassSchema);
