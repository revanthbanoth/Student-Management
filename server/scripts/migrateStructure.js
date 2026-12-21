const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Student = require('../models/Student');
const Class = require('../models/Class');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const AcademicYear = require('../models/AcademicYear');
const Subject = require('../models/Subject');
const TeacherAssignment = require('../models/TeacherAssignment');

const normalizeToUtcDate = (d) => {
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return null;
    return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
};

const run = async () => {
    const dryRun = process.argv.includes('--dry-run');
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is required in environment variables.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to MongoDB (${mongoose.connection.name})${dryRun ? ' [DRY RUN]' : ''}`);

    // 1. Backfill class_id on students
    const classes = await Class.find({ isDeleted: { $ne: true } });
    const classMap = new Map(classes.map((c) => [`${c.name}::${c.section}`, c._id]));

    const students = await Student.find({});
    let linkedCount = 0;
    let unmatchedCount = 0;

    for (const s of students) {
        if (!s.class_id && s.grade && s.section) {
            const matchId = classMap.get(`${s.grade}::${s.section}`);
            if (matchId) {
                linkedCount++;
                if (!dryRun) {
                    s.class_id = matchId;
                    await s.save();
                }
            } else {
                unmatchedCount++;
            }
        }
    }
    console.log(`Students class_id backfill: ${linkedCount} linked, ${unmatchedCount} unmatched.`);

    // 2. Normalize attendance dates to UTC midnight (never deletes docs)
    const attendanceDocs = await Attendance.find({});
    let normalizedCount = 0;
    for (const att of attendanceDocs) {
        const normalized = normalizeToUtcDate(att.date);
        if (normalized && normalized.getTime() !== new Date(att.date).getTime()) {
            normalizedCount++;
            if (!dryRun) {
                att.date = normalized;
                await att.save();
            }
        }
    }
    console.log(`Attendance dates normalized: ${normalizedCount}.`);

    // 3. Ensure unique indexes exist
    if (!dryRun) {
        await Promise.all([
            Class.syncIndexes(),
            Attendance.syncIndexes(),
            Mark.syncIndexes(),
            AcademicYear.syncIndexes(),
            Subject.syncIndexes(),
            TeacherAssignment.syncIndexes(),
            Student.syncIndexes()
        ]);
        console.log('Indexes synced successfully.');
    }
};

run()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('migrateStructure failed:', err.message);
        process.exit(1);
    })
    .finally(() => mongoose.disconnect().catch(() => {}));
