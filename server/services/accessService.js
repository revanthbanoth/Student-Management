const Class = require('../models/Class');
const Student = require('../models/Student');

const normalizeDateUtc = (input) => {
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
        return new Date(`${input}T00:00:00.000Z`);
    }
    const d = new Date(input);
    if (Number.isNaN(d.getTime())) {
        const err = new Error('Invalid date format.');
        err.statusCode = 400;
        throw err;
    }
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

const activeFilter = (extra = {}) => ({
    isDeleted: { $ne: true },
    ...extra
});

const resolveClassForStudent = async ({ class_id, grade, section }) => {
    if (class_id) {
        return Class.findOne(activeFilter({ _id: class_id }));
    }
    if (grade && section) {
        return Class.findOne(activeFilter({ name: grade, section }));
    }
    return null;
};

const isTeacherAssignedToClass = async (teacherId, cls) => {
    if (!cls) return false;
    return String(cls.teacher_id) === String(teacherId);
};

const isTeacherAssignedToStudent = async (teacherId, studentId) => {
    const student = await Student.findOne(activeFilter({ _id: studentId }));
    if (!student) {
        const err = new Error('Student not found');
        err.statusCode = 404;
        throw err;
    }
    const cls = await resolveClassForStudent({
        class_id: student.class_id,
        grade: student.grade,
        section: student.section
    });
    return { student, cls, assigned: await isTeacherAssignedToClass(teacherId, cls) };
};

module.exports = {
    normalizeDateUtc,
    activeFilter,
    resolveClassForStudent,
    isTeacherAssignedToClass,
    isTeacherAssignedToStudent
};
