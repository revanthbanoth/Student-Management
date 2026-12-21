const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');

const Teacher = require('../models/Teacher');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const registerTeacherSchema = z.object({
    username: z.string().trim().min(2).max(100),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    email: z.string().trim().email(),
    subject: z.string().trim().min(1).max(100),
    contact: z.string().trim().min(5).max(30)
});

const updateTeacherSchema = z.object({
    username: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    subject: z.string().trim().min(1).max(100),
    contact: z.string().trim().min(5).max(30)
});

router.use(requireAuth);

router.post('/register', requireRole('admin'), validateBody(registerTeacherSchema), async (req, res, next) => {
    try {
        const { username, password, email, subject, contact } = req.body;
        const existing = await Teacher.findOne({ $or: [{ username }, { email }] });
        if (existing) {
            return res.status(409).json({ message: 'A teacher with this username or email already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const newTeacher = new Teacher({
            username,
            password: hashedPassword,
            email,
            subject,
            contact
        });
        await newTeacher.save();

        const safeTeacher = newTeacher.toObject();
        delete safeTeacher.password;
        return res.status(201).json({ registered: true, teacher: safeTeacher });
    } catch (err) {
        return next(err);
    }
});

router.get('/teachers', requireRole('admin'), async (req, res, next) => {
    try {
        const teachers = await Teacher.find();
        return res.json(teachers);
    } catch (err) {
        return next(err);
    }
});

router.get('/teacher/:id', requireRole('admin', 'teacher'), async (req, res, next) => {
    try {
        if (req.user.role === 'teacher' && req.user.id !== req.params.id) {
            return res.status(403).json({ message: 'You can only view your own profile.' });
        }
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        return res.json(teacher);
    } catch (err) {
        return next(err);
    }
});

router.put('/teacher/:id', requireRole('admin'), validateBody(updateTeacherSchema), async (req, res, next) => {
    try {
        const { username, email, subject, contact } = req.body;
        const updatedTeacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            { username, email, subject, contact },
            { new: true, runValidators: true }
        );
        if (!updatedTeacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        return res.json({ updated: true, teacher: updatedTeacher });
    } catch (err) {
        return next(err);
    }
});

router.delete('/teacher/:id', requireRole('admin'), async (req, res, next) => {
    try {
        const deleted = await Teacher.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
