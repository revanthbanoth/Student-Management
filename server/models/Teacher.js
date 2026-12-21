const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    email: { type: String, required: true, unique: true, trim: true },
    subject: { type: String, required: true, trim: true },
    contact: { type: String, required: true, trim: true },
    mustChangePassword: { type: Boolean, default: false },
    resetPasswordTokenHash: { type: String, default: null, select: false },
    resetPasswordExpires: { type: Date, default: null, select: false },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Teacher', TeacherSchema);
