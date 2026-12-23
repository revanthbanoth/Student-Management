const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const AcademicYear = require('../models/AcademicYear');
const Attendance = require('../models/Attendance');
const AuditLog = require('../models/AuditLog');
const { activeFilter, normalizeDateUtc } = require('../services/accessService');
const { canonicalGradeKey, formatGradeLabel } = require('../utils/gradeUtils');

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

        // Merge any grade format variants (e.g. "10", "10th", "Grade 10", "Grade Grade 10") into one bar
        const gradeMap = new Map();
        studentsByGrade.forEach((g) => {
            const key = canonicalGradeKey(g._id || '');
            const mapKey = key || '__unassigned__';
            const existing = gradeMap.get(mapKey) || {
                key: mapKey,
                grade: key ? formatGradeLabel(key) : 'Unassigned',
                count: 0
            };
            existing.count += g.count;
            gradeMap.set(mapKey, existing);
        });
        const normalizedGrades = Array.from(gradeMap.values()).sort((a, b) => {
            const na = Number(a.key);
            const nb = Number(b.key);
            if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
            return a.grade.localeCompare(b.grade);
        });

        return res.json({
            students: studentCount,
            teachers: teacherCount,
            classes: classCount,
            subjects: subjectCount,
            currentAcademicYear: currentYear?.name || null,
            studentsByGrade: normalizedGrades.map(({ grade, count }) => ({ grade, count })),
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
