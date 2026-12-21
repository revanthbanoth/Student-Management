const mongoose = require('mongoose');

const guardianSchema = new mongoose.Schema({
    name: { type: String, trim: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    relation: { type: String, trim: true, default: '' }
}, { _id: false });

const studentSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    roll: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    admissionNumber: {
        type: String,
        trim: true,
        sparse: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    class_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Class',
        default: null
    },
    grade: {
        type: String,
        required: true,
        trim: true
    },
    section: {
        type: String,
        required: false,
        trim: true
    },
    gender: {
        type: String,
        required: true,
        enum: ['Male', 'Female', 'Other']
    },
    dateOfBirth: {
        type: Date,
        default: null
    },
    photoUrl: {
        type: String,
        default: null
    },
    email: {
        type: String,
        trim: true,
        default: ''
    },
    contact: {
        type: String,
        trim: true,
        default: ''
    },
    address: {
        type: String,
        trim: true,
        default: ''
    },
    guardian: {
        type: guardianSchema,
        default: () => ({})
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Graduated', 'Transferred'],
        default: 'Active'
    },
    mustChangePassword: {
        type: Boolean,
        default: false
    },
    resetPasswordTokenHash: {
        type: String,
        default: null,
        select: false
    },
    resetPasswordExpires: {
        type: Date,
        default: null,
        select: false
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

studentSchema.index({ class_id: 1, isDeleted: 1 });
studentSchema.index({ grade: 1, section: 1, isDeleted: 1 });

module.exports = mongoose.model('Student', studentSchema);
