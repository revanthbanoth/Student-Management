const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Class = require('../models/Class');
const Student = require('../models/Student');
const Notification = require('../models/Notification');
const Timetable = require('../models/Timetable');
const {
    activeFilter,
    isTeacherAssignedToClass,
    isTeacherAssignedToStudent
} = require('../services/accessService');
const {
    recordAttendance,
    getClassAttendanceByDate,
    upsertMark
} = require('../services/academicService');
const { logAudit } = require('../services/auditService');

const saveAttendance = async (req, res, next) => {
    try {
        const { student_id, class_id, date, period, status } = req.body;
        const cls = await Class.findOne(activeFilter({ _id: class_id }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        await recordAttendance({
            student_id,
            class_id,
            date,
            period,
            status,
            changedBy: `${req.user.username} (${req.user.role})`
        });
        return res.json({ recorded: true });
    } catch (err) {
        return next(err);
    }
};

const saveBulkAttendance = async (req, res, next) => {
    try {
        const { class_id, date, records } = req.body;
        const cls = await Class.findOne(activeFilter({ _id: class_id }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        const changedBy = `${req.user.username} (${req.user.role})`;
        for (const rec of records) {
            await recordAttendance({
                student_id: rec.student_id,
                class_id,
                date,
                period: rec.period,
                status: rec.status,
                changedBy
            });
        }

        await logAudit(req, {
            action: 'BULK_ATTENDANCE',
            entityType: 'Attendance',
            entityId: class_id,
            details: { date, count: records.length }
        });

        return res.json({ recorded: true, count: records.length });
    } catch (err) {
        return next(err);
    }
};

const getStudentAttendance = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own attendance.' });
        }
        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, studentId);
            if (!assigned) return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
        }
        const attendance = await Attendance.find({ student_id: studentId }).sort({ date: -1 });
        return res.json(attendance);
    } catch (err) {
        return next(err);
    }
};

const getClassAttendance = async (req, res, next) => {
    try {
        const { classId, date } = req.params;
        const cls = await Class.findOne(activeFilter({ _id: classId }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        const attendance = await getClassAttendanceByDate(classId, date);
        return res.json(attendance);
    } catch (err) {
        return next(err);
    }
};

const saveMark = async (req, res, next) => {
    try {
        const { student_id, subject, score, max_score = 100, exam_type } = req.body;
        if (score > max_score) return res.status(400).json({ message: 'Score cannot exceed max score.' });
        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, student_id);
            if (!assigned) return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
        }
        const mark = await upsertMark({ student_id, subject, score, max_score, exam_type });
        await logAudit(req, {
            action: 'UPSERT',
            entityType: 'Mark',
            entityId: mark._id,
            details: { student_id, subject, exam_type, score, max_score }
        });
        return res.status(200).json({ recorded: true, mark });
    } catch (err) {
        return next(err);
    }
};

const saveBulkMarks = async (req, res, next) => {
    try {
        const { class_id, subject, exam_type, max_score = 100, entries } = req.body;
        if (class_id && req.user.role === 'teacher') {
            const cls = await Class.findOne(activeFilter({ _id: class_id }));
            if (!cls || !(await isTeacherAssignedToClass(req.user.id, cls))) {
                return res.status(403).json({ message: 'You are not assigned to this class.' });
            }
        }

        let saved = 0;
        const notifications = [];
        for (const entry of entries) {
            if (entry.score > max_score) {
                return res.status(400).json({ message: `Score ${entry.score} exceeds max score ${max_score}.` });
            }
            if (req.user.role === 'teacher' && !class_id) {
                const { assigned } = await isTeacherAssignedToStudent(req.user.id, entry.student_id);
                if (!assigned) return res.status(403).json({ message: 'You are not assigned to one or more students.' });
            }
            await upsertMark({ student_id: entry.student_id, subject, score: entry.score, max_score, exam_type });
            notifications.push({
                recipient_role: 'student',
                recipient_id: entry.student_id,
                message: `New marks posted for ${subject} (${exam_type}): ${entry.score}/${max_score}`,
                type: 'result'
            });
            saved++;
        }

        if (notifications.length > 0) {
            await Notification.insertMany(notifications).catch(() => {});
        }

        await logAudit(req, {
            action: 'BULK_MARKS',
            entityType: 'Mark',
            details: { subject, exam_type, count: saved }
        });

        return res.json({ recorded: true, count: saved });
    } catch (err) {
        return next(err);
    }
};

const getStudentMarks = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own marks.' });
        }
        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, studentId);
            if (!assigned) return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
        }
        const marks = await Mark.find({ student_id: studentId });
        return res.json(marks);
    } catch (err) {
        return next(err);
    }
};

const getClassAnalytics = async (req, res, next) => {
    try {
        const { classId } = req.params;
        const threshold = Math.min(Math.max(Number(req.query.threshold) || 75, 1), 100);
        const cls = await Class.findOne(activeFilter({ _id: classId }));
        if (!cls) return res.status(404).json({ message: 'Class not found' });
        if (req.user.role === 'teacher' && !(await isTeacherAssignedToClass(req.user.id, cls))) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }

        const students = await Student.find(activeFilter({ grade: cls.name, section: cls.section })).sort({ roll: 1 });
        const studentIds = students.map((s) => s._id);

        const [attendanceDocs, markDocs] = await Promise.all([
            Attendance.find({ student_id: { $in: studentIds } }),
            Mark.find({ student_id: { $in: studentIds } })
        ]);

        const attMap = new Map();
        for (const doc of attendanceDocs) {
            const id = String(doc.student_id);
            const cur = attMap.get(id) || { present: 0, total: 0 };
            if (doc.periods) {
                Object.values(doc.periods).forEach((val) => {
                    if (val === 'Present') { cur.present++; cur.total++; }
                    else if (val === 'Absent') { cur.total++; }
                });
            }
            attMap.set(id, cur);
        }

        const studentAttendance = students.map((s) => {
            const stat = attMap.get(String(s._id)) || { present: 0, total: 0 };
            const percentage = stat.total > 0 ? Number(((stat.present / stat.total) * 100).toFixed(1)) : 0;
            return {
                _id: s._id,
                username: s.username,
                roll: s.roll,
                present: stat.present,
                total: stat.total,
                percentage,
                isLow: stat.total > 0 && percentage < threshold
            };
        });

        const lowAttendance = studentAttendance.filter((s) => s.isLow);

        const subjectAgg = new Map();
        for (const m of markDocs) {
            const key = `${m.subject}__${m.exam_type}`;
            const cur = subjectAgg.get(key) || { subject: m.subject, exam_type: m.exam_type, sumPct: 0, count: 0 };
            cur.sumPct += m.max_score > 0 ? (m.score / m.max_score) * 100 : 0;
            cur.count++;
            subjectAgg.set(key, cur);
        }

        const subjectPerformance = Array.from(subjectAgg.values()).map((x) => ({
            subject: x.subject,
            exam_type: x.exam_type,
            averagePercent: Number((x.sumPct / x.count).toFixed(1)),
            studentsGraded: x.count
        }));

        return res.json({
            threshold,
            totalStudents: students.length,
            studentAttendance,
            lowAttendance,
            subjectPerformance
        });
    } catch (err) {
        return next(err);
    }
};

const getStudentAttendanceSummary = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own attendance.' });
        }
        const student = await Student.findOne(activeFilter({ _id: studentId }));
        if (!student) return res.status(404).json({ message: 'Student not found' });

        if (req.user.role === 'teacher') {
            const { assigned } = await isTeacherAssignedToStudent(req.user.id, studentId);
            if (!assigned) return res.status(403).json({ message: 'You are not assigned to this student\'s class.' });
        }

        const [records, timetable] = await Promise.all([
            Attendance.find({ student_id: studentId }).sort({ date: -1 }),
            student.class_id
                ? Timetable.find(activeFilter({ class_id: student.class_id })).populate('subject_id', 'name code')
                : []
        ]);

        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const ttMap = new Map();
        timetable.forEach((t) => ttMap.set(`${t.dayOfWeek}-${t.period}`, t.subject_id?.name || `Period ${t.period}`));

        let overallPresent = 0;
        let overallTotal = 0;
        const monthlyMap = new Map();
        const subjectMap = new Map();

        for (const rec of records) {
            const dt = new Date(rec.date);
            const monthKey = dt.toISOString().slice(0, 7);
            const dayName = dayNames[dt.getUTCDay()];
            const mStat = monthlyMap.get(monthKey) || { month: monthKey, present: 0, total: 0 };

            if (rec.periods) {
                for (let p = 1; p <= 6; p++) {
                    const status = rec.periods[`period${p}`];
                    if (status !== 'Present' && status !== 'Absent') continue;

                    const subjectName = ttMap.get(`${dayName}-${p}`) || `Period ${p}`;
                    const sStat = subjectMap.get(subjectName) || { subject: subjectName, present: 0, total: 0 };

                    overallTotal++;
                    mStat.total++;
                    sStat.total++;
                    if (status === 'Present') {
                        overallPresent++;
                        mStat.present++;
                        sStat.present++;
                    }
                    subjectMap.set(subjectName, sStat);
                }
            }
            monthlyMap.set(monthKey, mStat);
        }

        const toPct = (p, t) => (t > 0 ? Number(((p / t) * 100).toFixed(1)) : 0);

        return res.json({
            overall: { present: overallPresent, total: overallTotal, percentage: toPct(overallPresent, overallTotal) },
            byMonth: Array.from(monthlyMap.values()).map((m) => ({ ...m, percentage: toPct(m.present, m.total) })),
            bySubject: Array.from(subjectMap.values()).map((s) => ({ ...s, percentage: toPct(s.present, s.total) }))
        });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    saveAttendance,
    saveBulkAttendance,
    getStudentAttendance,
    getStudentAttendanceSummary,
    getClassAttendance,
    saveMark,
    saveBulkMarks,
    getStudentMarks,
    getClassAnalytics
};
