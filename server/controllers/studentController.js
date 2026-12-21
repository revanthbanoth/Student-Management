const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const Class = require('../models/Class');
const Notification = require('../models/Notification');
const { activeFilter, resolveClassForStudent } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const listByGrade = async (req, res, next) => {
    try {
        const students = await Student.find(activeFilter({ grade: req.params.grade }));
        return res.json(students);
    } catch (err) {
        return next(err);
    }
};

const listByGradeAndSection = async (req, res, next) => {
    try {
        const { grade, section } = req.params;
        if (req.user.role === 'teacher') {
            const assignedClass = await Class.findOne(activeFilter({
                name: grade,
                section,
                teacher_id: req.user.id
            }));
            if (!assignedClass) {
                return res.status(403).json({ message: 'You are not assigned to this class section.' });
            }
        }
        const students = await Student.find(activeFilter({ grade, section }));
        return res.json(students);
    } catch (err) {
        return next(err);
    }
};

const registerStudent = async (req, res, next) => {
    try {
        const { username, roll, password, grade, section, gender, class_id, ...profile } = req.body;
        const existing = await Student.findOne({ $or: [{ roll }, { username }] });
        if (existing) {
            return res.status(409).json({ message: 'A student with this roll number or username already exists.' });
        }

        const matchedClass = await resolveClassForStudent({ class_id, grade, section });
        const hashedPassword = await bcrypt.hash(password, 12);

        const newStudent = await Student.create({
            username,
            roll,
            password: hashedPassword,
            class_id: matchedClass ? matchedClass._id : null,
            grade: matchedClass ? matchedClass.name : grade,
            section: matchedClass ? matchedClass.section : section,
            gender,
            ...profile,
            dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth) : null
        });

        try {
            if (matchedClass && matchedClass.teacher_id) {
                await Notification.create({
                    recipient_id: matchedClass.teacher_id,
                    recipient_role: 'teacher',
                    message: `New student ${username} (Roll: ${roll}) has been added to your class ${newStudent.grade}-${newStudent.section}.`,
                    type: 'alert'
                });
            }
        } catch (notifErr) {
            console.error('Notification error:', notifErr.message);
        }

        await logAudit(req, {
            action: 'CREATE',
            entityType: 'Student',
            entityId: newStudent._id,
            details: { username, roll, grade: newStudent.grade, section: newStudent.section }
        });

        const safeStudent = newStudent.toObject();
        delete safeStudent.password;
        return res.status(201).json({ registered: true, student: safeStudent });
    } catch (err) {
        return next(err);
    }
};

const listAllStudents = async (req, res, next) => {
    try {
        const students = await Student.find(activeFilter()).populate('class_id', 'name section');
        return res.json(students);
    } catch (err) {
        return next(err);
    }
};

const getStudentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.user.role === 'student' && req.user.id !== id) {
            return res.status(403).json({ message: 'You can only view your own profile.' });
        }
        const student = await Student.findOne(activeFilter({ _id: id })).populate('class_id', 'name section');
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.json(student);
    } catch (err) {
        return next(err);
    }
};

const updateStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { username, roll, grade, section, gender, class_id, ...profile } = req.body;
        const matchedClass = await resolveClassForStudent({ class_id, grade, section });

        const updateFields = {
            username,
            roll,
            grade: matchedClass ? matchedClass.name : grade,
            ...profile
        };
        if (section !== undefined) updateFields.section = matchedClass ? matchedClass.section : section;
        if (gender !== undefined) updateFields.gender = gender;
        if (matchedClass) updateFields.class_id = matchedClass._id;
        if (profile.dateOfBirth !== undefined) {
            updateFields.dateOfBirth = profile.dateOfBirth ? new Date(profile.dateOfBirth) : null;
        }

        const updatedStudent = await Student.findOneAndUpdate(
            activeFilter({ _id: id }),
            updateFields,
            { new: true, runValidators: true }
        );
        if (!updatedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }

        await logAudit(req, {
            action: 'UPDATE',
            entityType: 'Student',
            entityId: updatedStudent._id,
            details: { username, roll, grade: updatedStudent.grade, section: updatedStudent.section }
        });

        return res.json({ updated: true, student: updatedStudent });
    } catch (err) {
        return next(err);
    }
};

const deleteStudent = async (req, res, next) => {
    try {
        const deletedStudent = await Student.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date(), status: 'Inactive' },
            { new: true }
        );
        if (!deletedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }

        await logAudit(req, {
            action: 'DELETE',
            entityType: 'Student',
            entityId: deletedStudent._id,
            details: { username: deletedStudent.username, roll: deletedStudent.roll, softDelete: true }
        });

        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listByGrade,
    listByGradeAndSection,
    registerStudent,
    listAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
};
