const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const AcademicYear = require('../models/AcademicYear');
const Attendance = require('../models/Attendance');
const AuditLog = require('../models/AuditLog');
const { activeFilter, normalizeDateUtc } = require('../services/accessService');

const getStats = async (req, res, next) => {
    try {
        const today = normalizeDateUtc(new Date().toISOString().slice(0, 10));

        const [
            studentCount,
            teacherCount,
            classCount,
            subjectCount,
            currentYear,
            studentsByGrade,
            genderBreakdown,
            todayAttendanceDocs,
            recentAudit
        ] = await Promise.all([
            Student.countDocuments(activeFilter()),
            Teacher.countDocuments(activeFilter()),
            Class.countDocuments(activeFilter()),
            Subject.countDocuments(activeFilter()),
            AcademicYear.findOne(activeFilter({ isCurrent: true })).select('name startDate endDate'),
            Student.aggregate([
                { $match: activeFilter() },
                { $group: { _id: '$grade', count: { $sum: 1 } } },
                { $sort: { _id: 1 } }
            ]),
            Student.aggregate([
                { $match: activeFilter() },
                { $group: { _id: '$gender', count: { $sum: 1 } } }
            ]),
            Attendance.find({ date: today }).select('periods'),
            AuditLog.find().sort({ createdAt: -1 }).limit(8)
        ]);

        let presentMarks = 0;
        let absentMarks = 0;
        todayAttendanceDocs.forEach((doc) => {
            if (doc.periods) {
                Object.values(doc.periods).forEach((val) => {
                    if (val === 'Present') presentMarks++;
                    else if (val === 'Absent') absentMarks++;
                });
            }
        });

        return res.json({
            students: studentCount,
            teachers: teacherCount,
            classes: classCount,
            subjects: subjectCount,
            currentAcademicYear: currentYear?.name || null,
            studentsByGrade: studentsByGrade.map((g) => ({ grade: g._id || 'Unassigned', count: g.count })),
            genderBreakdown: genderBreakdown.map((g) => ({ name: g._id || 'Other', value: g.count })),
            todayAttendance: {
                present: presentMarks,
                absent: absentMarks,
                total: presentMarks + absentMarks
            },
            recentAudit
        });
    } catch (err) {
        return next(err);
    }
};

module.exports = { getStats };
