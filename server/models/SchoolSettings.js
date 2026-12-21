const mongoose = require('mongoose');

const SchoolSettingsSchema = new mongoose.Schema({
    key: { type: String, default: 'default', unique: true },
    schoolName: { type: String, default: 'Campus Nexus High School', trim: true },
    subtitle: { type: String, default: 'Academic Excellence Portal', trim: true },
    address: { type: String, default: 'Campus Road, City - 500001', trim: true },
    logoUrl: { type: String, default: '' },
    examCentre: { type: String, default: 'Main Campus, Block B', trim: true }
}, { timestamps: true });

module.exports = mongoose.model('SchoolSettings', SchoolSettingsSchema);
