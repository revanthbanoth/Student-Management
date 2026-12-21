const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    email: {
        type: String,
        trim: true,
        default: ''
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
    }
});

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;
