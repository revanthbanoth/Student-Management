const mongoose = require('mongoose');

const HomeworkSchema = new mongoose.Schema({
    class_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    teacher_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    subject: { type: String, default: '', trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dueDate: { type: Date, required: true },
    attachmentPublicId: { type: String, default: null },
    attachmentResourceType: { type: String, default: null },
    attachmentType: { type: String, default: null },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });

HomeworkSchema.index({ class_id: 1, dueDate: -1, isDeleted: 1 });

module.exports = mongoose.model('Homework', HomeworkSchema);
