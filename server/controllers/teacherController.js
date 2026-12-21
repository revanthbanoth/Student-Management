const bcrypt = require('bcryptjs');
const Teacher = require('../models/Teacher');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const registerTeacher = async (req, res, next) => {
    try {
        const { username, password, email, subject, contact } = req.body;
        const existing = await Teacher.findOne({ $or: [{ username }, { email }] });
        if (existing) {
            return res.status(409).json({ message: 'A teacher with this username or email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const newTeacher = await Teacher.create({
            username,
            password: hashedPassword,
            email,
            subject,
            contact
        });

        await logAudit(req, {
            action: 'CREATE',
            entityType: 'Teacher',
            entityId: newTeacher._id,
            details: { username, email, subject }
        });

        const safeTeacher = newTeacher.toObject();
        delete safeTeacher.password;
        return res.status(201).json({ registered: true, teacher: safeTeacher });
    } catch (err) {
        return next(err);
    }
};

const listTeachers = async (req, res, next) => {
    try {
        const teachers = await Teacher.find(activeFilter());
        return res.json(teachers);
    } catch (err) {
        return next(err);
    }
};

const getTeacherById = async (req, res, next) => {
    try {
        if (req.user.role === 'teacher' && req.user.id !== req.params.id) {
            return res.status(403).json({ message: 'You can only view your own profile.' });
        }
        const teacher = await Teacher.findOne(activeFilter({ _id: req.params.id }));
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        return res.json(teacher);
    } catch (err) {
        return next(err);
    }
};

const updateTeacher = async (req, res, next) => {
    try {
        const { username, email, subject, contact } = req.body;
        const updatedTeacher = await Teacher.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { username, email, subject, contact },
            { new: true, runValidators: true }
        );
        if (!updatedTeacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        await logAudit(req, {
            action: 'UPDATE',
            entityType: 'Teacher',
            entityId: updatedTeacher._id,
            details: { username, email, subject }
        });

        return res.json({ updated: true, teacher: updatedTeacher });
    } catch (err) {
        return next(err);
    }
};

const deleteTeacher = async (req, res, next) => {
    try {
        const deleted = await Teacher.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        );
        if (!deleted) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        await logAudit(req, {
            action: 'DELETE',
            entityType: 'Teacher',
            entityId: deleted._id,
            details: { username: deleted.username, softDelete: true }
        });

        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    registerTeacher,
    listTeachers,
    getTeacherById,
    updateTeacher,
    deleteTeacher
};
