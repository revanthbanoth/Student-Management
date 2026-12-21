const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const request = require('supertest');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Always derive an isolated test database so dev/prod data is never touched
const deriveTestUri = () => {
    if (process.env.TEST_MONGO_URI) return process.env.TEST_MONGO_URI;
    const base = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_management_test';
    return base.replace(/\/([^/?]+)(\?|$)/, '/student_management_test$2');
};

process.env.NODE_ENV = 'test';
process.env.MONGO_URI = deriveTestUri();
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || crypto.randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || crypto.randomBytes(32).toString('hex');

const app = require('../index');
const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Exam = require('../models/Exam');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const FeeStructure = require('../models/FeeStructure');
const FeePayment = require('../models/FeePayment');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const extractAuth = (res) => {
    const raw = res.headers['set-cookie'] || [];
    const cookieHeader = raw.map((c) => c.split(';')[0]).join('; ');
    const csrfCookie = raw.find((c) => c.startsWith('csrfToken='));
    const csrf = csrfCookie ? csrfCookie.split(';')[0].split('=')[1] : '';
    return { cookie: cookieHeader, csrf };
};

describe('Student Management API & Role Flows (test DB)', () => {
    let adminAuth, teacherAuth, otherTeacherAuth, studentAuth;
    let teacherId, classId, studentId, otherStudentId, examId;

    before(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGO_URI);
        } else if (mongoose.connection.readyState === 2) {
            await mongoose.connection.asPromise();
        }
        assert.match(mongoose.connection.name, /test/i, `Refusing to run tests on non-test DB: ${mongoose.connection.name}`);

        // Clean test DB collections only
        await Promise.all([
            Admin.deleteMany({}),
            Teacher.deleteMany({}),
            Student.deleteMany({}),
            Class.deleteMany({}),
            Exam.deleteMany({}),
            Attendance.deleteMany({}),
            Mark.deleteMany({}),
            FeeStructure.deleteMany({}),
            FeePayment.deleteMany({}),
            Notification.deleteMany({}),
            AuditLog.deleteMany({})
        ]);

        const pw = await bcrypt.hash('TestPass@123', 10);
        await Admin.create({ username: 't_admin', password: pw });
        const t1 = await Teacher.create({ username: 't_teacher1', password: pw, email: 't1@test.local', subject: 'Math', contact: '1111111111' });
        await Teacher.create({ username: 't_teacher2', password: pw, email: 't2@test.local', subject: 'Sci', contact: '2222222222' });
        teacherId = String(t1._id);

        const cls = await Class.create({ name: '10', section: 'A', teacher_id: t1._id });
        classId = String(cls._id);

        const s1 = await Student.create({ username: 't_student1', roll: 'T-101', password: pw, class_id: cls._id, grade: '10', section: 'A', gender: 'Female' });
        const s2 = await Student.create({ username: 't_student2', roll: 'T-102', password: pw, grade: '10', section: 'B', gender: 'Male' });
        studentId = String(s1._id);
        otherStudentId = String(s2._id);

        const aRes = await request(app).post('/auth/login').send({ username: 't_admin', password: 'TestPass@123', role: 'admin' });
        assert.equal(aRes.status, 200);
        adminAuth = extractAuth(aRes);

        const t1Res = await request(app).post('/auth/login').send({ username: 't_teacher1', password: 'TestPass@123', role: 'teacher' });
        assert.equal(t1Res.status, 200);
        teacherAuth = extractAuth(t1Res);

        const t2Res = await request(app).post('/auth/login').send({ username: 't_teacher2', password: 'TestPass@123', role: 'teacher' });
        assert.equal(t2Res.status, 200);
        otherTeacherAuth = extractAuth(t2Res);

        // Student login by roll number
        const sRes = await request(app).post('/auth/login').send({ username: 'T-101', password: 'TestPass@123', role: 'student' });
        assert.equal(sRes.status, 200);
        studentAuth = extractAuth(sRes);
    });

    after(async () => {
        await mongoose.disconnect().catch(() => {});
    });

    it('rejects unauthenticated requests and missing CSRF', async () => {
        const unauth = await request(app).get('/student/students');
        assert.equal(unauth.status, 401);

        const noCsrf = await request(app)
            .post('/subject')
            .set('Cookie', adminAuth.cookie)
            .send({ name: 'English', code: 'ENG10' });
        assert.equal(noCsrf.status, 403);
    });

    it('enforces student and teacher role isolation', async () => {
        const stuOther = await request(app).get(`/student/student/${otherStudentId}`).set('Cookie', studentAuth.cookie);
        assert.equal(stuOther.status, 403);

        const stuSelf = await request(app).get(`/student/student/${studentId}`).set('Cookie', studentAuth.cookie);
        assert.equal(stuSelf.status, 200);
        assert.equal(stuSelf.body.password, undefined);

        const t2Class = await request(app).get(`/class/class/${classId}`).set('Cookie', otherTeacherAuth.cookie);
        assert.equal(t2Class.status, 403);
    });

    it('records bulk attendance with history and upserts bulk marks', async () => {
        const attBulk = await request(app)
            .post('/academic/attendance/bulk')
            .set('Cookie', teacherAuth.cookie)
            .set('X-CSRF-Token', teacherAuth.csrf)
            .send({
                class_id: classId,
                date: '2026-12-21',
                records: [
                    { student_id: studentId, period: 1, status: 'Present' },
                    { student_id: studentId, period: 2, status: 'Present' }
                ]
            });
        assert.equal(attBulk.status, 200);

        await request(app)
            .post('/academic/attendance')
            .set('Cookie', teacherAuth.cookie)
            .set('X-CSRF-Token', teacherAuth.csrf)
            .send({ student_id: studentId, class_id: classId, date: '2026-12-21', period: 2, status: 'Absent' });

        const summary = await request(app)
            .get(`/academic/attendance/${studentId}/summary`)
            .set('Cookie', studentAuth.cookie);
        assert.equal(summary.status, 200);
        assert.equal(summary.body.overall.percentage, 50);

        const marks = await request(app)
            .post('/academic/marks/bulk')
            .set('Cookie', teacherAuth.cookie)
            .set('X-CSRF-Token', teacherAuth.csrf)
            .send({
                class_id: classId,
                subject: 'Math',
                exam_type: 'Final',
                max_score: 100,
                entries: [{ student_id: studentId, score: 88 }]
            });
        assert.equal(marks.status, 200);
    });

    it('enforces hall ticket release and block status', async () => {
        const examRes = await request(app)
            .post('/exam/create')
            .set('Cookie', adminAuth.cookie)
            .set('X-CSRF-Token', adminAuth.csrf)
            .send({ title: 'Test Final', startDate: '2026-12-25', endDate: '2026-12-30', timetable: [] });
        assert.equal(examRes.status, 201);
        examId = String(examRes.body.exam._id);

        const unreleased = await request(app).get(`/exam/hallticket/${examId}/student/${studentId}`).set('Cookie', studentAuth.cookie);
        assert.equal(unreleased.status, 403);

        await request(app).put(`/exam/release/${examId}`).set('Cookie', adminAuth.cookie).set('X-CSRF-Token', adminAuth.csrf);
        const released = await request(app).get(`/exam/hallticket/${examId}/student/${studentId}`).set('Cookie', studentAuth.cookie);
        assert.equal(released.status, 200);

        await request(app)
            .put(`/exam/block/${examId}`)
            .set('Cookie', adminAuth.cookie)
            .set('X-CSRF-Token', adminAuth.csrf)
            .send({ studentId, action: 'block' });
        const blocked = await request(app).get(`/exam/hallticket/${examId}/student/${studentId}`).set('Cookie', studentAuth.cookie);
        assert.equal(blocked.status, 403);
    });

    it('handles fee structures, manual payments, balances, and PDF receipts', async () => {
        const stRes = await request(app)
            .post('/fee/structure')
            .set('Cookie', adminAuth.cookie)
            .set('X-CSRF-Token', adminAuth.csrf)
            .send({ name: 'Tuition', grade: '10', amount: 5000, dueDate: '2026-12-31' });
        assert.equal(stRes.status, 201);

        const payRes = await request(app)
            .post('/fee/payment')
            .set('Cookie', adminAuth.cookie)
            .set('X-CSRF-Token', adminAuth.csrf)
            .send({ student_id: studentId, feeStructure_id: stRes.body.structure._id, amountPaid: 2000, method: 'Cash' });
        assert.equal(payRes.status, 201);

        const stuFees = await request(app).get(`/fee/student/${studentId}`).set('Cookie', studentAuth.cookie);
        assert.equal(stuFees.status, 200);
        assert.equal(stuFees.body.summary.balance, 3000);

        const receipt = await request(app).get(`/fee/receipt/${payRes.body.payment._id}`).set('Cookie', studentAuth.cookie);
        assert.equal(receipt.status, 200);
        assert.match(receipt.headers['content-type'], /application\/pdf/);
    });
});
