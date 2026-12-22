const Class = require('../models/Class');
const Student = require('../models/Student');
const TeacherAssignment = require('../models/TeacherAssignment');

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

// Matches "10", "10th", "Grade 10", "Class 10", "10th Grade", "Std 10" (case-insensitive)
const gradeMatchRegex = (grade) => {
    const trimmed = String(grade || '').trim();
    const numeric = trimmed
        .replace(/^(grade|class|std|standard)\s*/i, '')
        .replace(/(st|nd|rd|th)(\s*(grade|class|std|standard))?$/i, '')
        .replace(/\s*(grade|class|std|standard)$/i, '')
        .trim();
    if (numeric && /^\d+$/.test(numeric)) {
        return new RegExp(
            `^\\s*(?:(?:grade|class|std|standard)\\s*)?${escapeRegex(numeric)}(?:st|nd|rd|th)?(?:\\s*(?:grade|class|std|standard))?\\s*$`,
            'i'
        );
    }
    return new RegExp(`^\\s*${escapeRegex(trimmed)}\\s*$`, 'i');
};

const sectionMatchRegex = (section) =>
    new RegExp(`^\\s*${escapeRegex(String(section || '').trim())}\\s*$`, 'i');

const classStudentFilter = (cls) => {
    if (!cls) return activeFilter({ _id: null });
    const orClauses = [{ class_id: cls._id }];
    if (cls.name && cls.section) {
        orClauses.push({
            grade: gradeMatchRegex(cls.name),
            section: sectionMatchRegex(cls.section)
        });
    } else if (cls.name) {
        orClauses.push({ grade: gradeMatchRegex(cls.name) });
    }
    return activeFilter({ $or: orClauses });
};

const resolveClassForStudent = async ({ class_id, grade, section }) => {
    if (class_id) {
        return Class.findOne(activeFilter({ _id: class_id }));
    }
    if (grade && section) {
        return Class.findOne(activeFilter({
            name: gradeMatchRegex(grade),
            section: sectionMatchRegex(section)
        }));
    }
    return null;
};

const isTeacherAssignedToClass = async (teacherId, cls) => {
    if (!cls || !teacherId) return false;
    if (String(cls.teacher_id) === String(teacherId)) return true;
    const assignment = await TeacherAssignment.exists(activeFilter({
        teacher_id: teacherId,
        class_id: cls._id
    }));
    return Boolean(assignment);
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
    gradeMatchRegex,
    sectionMatchRegex,
    classStudentFilter,
    resolveClassForStudent,
    isTeacherAssignedToClass,
    isTeacherAssignedToStudent
};
