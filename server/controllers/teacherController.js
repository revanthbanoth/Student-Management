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
        const { search, subject, page, limit } = req.query;
        const filter = activeFilter();
        if (subject) filter.subject = new RegExp(subject.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        if (search && search.trim()) {
            const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
            filter.$or = [{ username: regex }, { email: regex }, { subject: regex }, { contact: regex }];
        }

        if (page || limit) {
            const pageNum = Math.max(Number(page) || 1, 1);
            const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 200);
            const skip = (pageNum - 1) * limitNum;
            const [teachers, total] = await Promise.all([
                Teacher.find(filter).sort({ username: 1 }).skip(skip).limit(limitNum),
                Teacher.countDocuments(filter)
            ]);
            return res.json({
                teachers,
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.max(Math.ceil(total / limitNum), 1)
            });
        }

        const teachers = await Teacher.find(filter).sort({ username: 1 });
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

const resetTeacherPassword = async (req, res, next) => {
    try {
        const hashedPassword = await bcrypt.hash(req.body.newPassword, 12);
        const teacher = await Teacher.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { password: hashedPassword },
            { new: true }
        );
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        await logAudit(req, {
            action: 'RESET_PASSWORD',
            entityType: 'Teacher',
            entityId: teacher._id,
            details: { username: teacher.username }
        });
        return res.json({ reset: true, message: 'Password reset successfully.' });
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
    resetTeacherPassword,
    deleteTeacher
};
