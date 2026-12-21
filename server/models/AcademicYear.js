const mongoose = require('mongoose');

const AcademicYearSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true }, // e.g. "2026-2027"
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isCurrent: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });

AcademicYearSchema.index(
    { name: 1 },
    { unique: true, partialFilterExpression: { isDeleted: false } }
);

module.exports = mongoose.model('AcademicYear', AcademicYearSchema);
