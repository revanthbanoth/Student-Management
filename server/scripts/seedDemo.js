const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const AcademicYear = require('../models/AcademicYear');
const FeeStructure = require('../models/FeeStructure');

const run = async () => {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('Refusing to run demo seed script in production (NODE_ENV=production).');
    }
    const uri = process.env.MONGO_URI || '';
    if (!uri) {
        throw new Error('MONGO_URI is required.');
    }

    await mongoose.connect(uri);
    const dbName = mongoose.connection.name;
    if (!/dev|test/i.test(dbName)) {
        throw new Error(`Refusing to seed demo data into "${dbName}". Database name must include "dev" or "test".`);
    }

    console.log(`Seeding demo data into "${dbName}"...`);
    const pw = await bcrypt.hash('Demo@123', 12);

    await Admin.findOneAndUpdate(
        { username: 'demo_admin' },
        { $setOnInsert: { username: 'demo_admin', password: pw, email: 'admin@demo.local' } },
        { upsert: true, new: true }
    );

    const teacher = await Teacher.findOneAndUpdate(
        { username: 'demo_teacher' },
        { $setOnInsert: { username: 'demo_teacher', password: pw, email: 'teacher@demo.local', subject: 'Mathematics', contact: '9000000001' } },
        { upsert: true, new: true }
    );

    const cls = await Class.findOneAndUpdate(
        { name: '10', section: 'A', isDeleted: false },
        { $setOnInsert: { name: '10', section: 'A', teacher_id: teacher._id } },
        { upsert: true, new: true }
    );

    await Student.findOneAndUpdate(
        { roll: 'DEMO-101' },
        {
            $setOnInsert: {
                username: 'demo_student',
                roll: 'DEMO-101',
                password: pw,
                class_id: cls._id,
                grade: '10',
                section: 'A',
                gender: 'Female',
                email: 'student@demo.local',
                contact: '9000000002'
            }
        },
        { upsert: true, new: true }
    );

    await Subject.findOneAndUpdate(
        { code: 'MATH10' },
        { $setOnInsert: { name: 'Mathematics', code: 'MATH10', description: 'Grade 10 Math' } },
        { upsert: true, new: true }
    );

    await AcademicYear.findOneAndUpdate(
        { name: '2026-2027' },
        { $setOnInsert: { name: '2026-2027', startDate: new Date('2026-06-01'), endDate: new Date('2027-04-30'), isCurrent: true } },
        { upsert: true, new: true }
    );

    await FeeStructure.findOneAndUpdate(
        { name: 'Demo Tuition Term 1', grade: '10' },
        { $setOnInsert: { name: 'Demo Tuition Term 1', grade: '10', amount: 15000, dueDate: new Date('2026-12-31') } },
        { upsert: true, new: true }
    );

    console.log('Demo data ready! Login with demo_admin / demo_teacher / demo_student (or DEMO-101), password: Demo@123');
};

run()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('seedDemo failed:', err.message);
        process.exit(1);
    })
    .finally(() => mongoose.disconnect().catch(() => {}));
