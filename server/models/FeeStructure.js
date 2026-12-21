const mongoose = require('mongoose');

const FeeStructureSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true }, // e.g. "Tuition Fee - Term 1"
    grade: { type: String, required: true, trim: true },
    academicYear_id: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', default: null },
    amount: { type: Number, required: true, min: 1 },
    dueDate: { type: Date, required: true },
    description: { type: String, default: '' },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });

FeeStructureSchema.index({ grade: 1, isDeleted: 1 });

module.exports = mongoose.model('FeeStructure', FeeStructureSchema);
