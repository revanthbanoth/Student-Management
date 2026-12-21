const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const { normalizeDateUtc } = require('./accessService');

const recordAttendance = async ({ student_id, class_id, date, period, status, changedBy = 'system' }) => {
    const normalizedDate = normalizeDateUtc(date);
    const periodNum = Number(period);
    const fieldName = `period${periodNum}`;

    let doc = await Attendance.findOne({ student_id, date: normalizedDate });
    if (!doc) {
        doc = new Attendance({
            student_id,
            class_id,
            date: normalizedDate,
            periods: { [fieldName]: status },
            history: [{
                period: periodNum,
                previousStatus: null,
                newStatus: status,
                changedBy,
                changedAt: new Date()
            }]
        });
        await doc.save();
        return doc;
    }

    const previousStatus = doc.periods?.[fieldName] || null;
    doc.class_id = class_id;
    doc.periods = { ...(doc.periods?.toObject ? doc.periods.toObject() : doc.periods), [fieldName]: status };
    if (previousStatus !== status) {
        doc.history.push({
            period: periodNum,
            previousStatus,
            newStatus: status,
            changedBy,
            changedAt: new Date()
        });
    }
    await doc.save();
    return doc;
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
