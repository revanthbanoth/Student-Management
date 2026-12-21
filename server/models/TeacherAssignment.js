const mongoose = require('mongoose');

const TeacherAssignmentSchema = new mongoose.Schema({
    teacher_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    class_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    subject_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    academicYear_id: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });

TeacherAssignmentSchema.index(
    { class_id: 1, subject_id: 1, academicYear_id: 1 },
    { unique: true, partialFilterExpression: { isDeleted: false } }
);

module.exports = mongoose.model('TeacherAssignment', TeacherAssignmentSchema);
