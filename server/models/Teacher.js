const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    email: { type: String, required: true, unique: true },
    subject: { type: String, required: true },
    contact: { type: String, required: true }
});

module.exports = mongoose.model('Teacher', TeacherSchema);
