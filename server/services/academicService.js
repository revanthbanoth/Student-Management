const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const { normalizeDateUtc } = require('./accessService');

const recordAttendance = async ({ student_id, class_id, date, period, status }) => {
    const normalizedDate = normalizeDateUtc(date);
    const periodKey = `periods.period${Number(period)}`;

    return Attendance.findOneAndUpdate(
        { student_id, date: normalizedDate },
        {
            $set: { class_id, [periodKey]: status },
            $setOnInsert: { student_id, date: normalizedDate }
        },
        { upsert: true, new: true, runValidators: true }
    );
};

const getClassAttendanceByDate = async (classId, date) => {
    const normalizedDate = normalizeDateUtc(date);
    return Attendance.find({ class_id: classId, date: normalizedDate });
};

const upsertMark = async ({ student_id, subject, score, max_score = 100, exam_type }) => {
    return Mark.findOneAndUpdate(
        { student_id, subject, exam_type },
        { $set: { score, max_score } },
        { upsert: true, new: true, runValidators: true }
    );
};

module.exports = {
    recordAttendance,
    getClassAttendanceByDate,
    upsertMark
};
