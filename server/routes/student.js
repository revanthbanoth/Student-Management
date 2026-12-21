const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');

const Student = require('../models/Student');
const Class = require('../models/Class');
const Notification = require('../models/Notification');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const registerStudentSchema = z.object({
    username: z.string().trim().min(2).max(100),
    roll: z.string().trim().min(1).max(50),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    grade: z.string().trim().min(1).max(50),
    section: z.string().trim().min(1).max(20),
    gender: z.enum(['Male', 'Female', 'Other'])
});

const updateStudentSchema = z.object({
    username: z.string().trim().min(2).max(100),
    roll: z.string().trim().min(1).max(50),
    grade: z.string().trim().min(1).max(50),
    section: z.string().trim().min(1).max(20).optional(),
    gender: z.enum(['Male', 'Female', 'Other']).optional()
});

router.use(requireAuth);

// Admin only: list students by grade
router.get('/students/grade/:grade', requireRole('admin'), async (req, res, next) => {
    try {
        const students = await Student.find({ grade: req.params.grade });
        return res.json(students);
    } catch (err) {
        return next(err);
    }
});

// Admin or assigned Teacher: list students by grade & section
router.get('/students/grade/:grade/section/:section', requireRole('admin', 'teacher'), async (req, res, next) => {
    try {
        const { grade, section } = req.params;
        if (req.user.role === 'teacher') {
            const assignedClass = await Class.findOne({
                name: grade,
                section,
                teacher_id: req.user.id
            });
            if (!assignedClass) {
                return res.status(403).json({ message: 'You are not assigned to this class section.' });
            }
        }
        const students = await Student.find({ grade, section });
        return res.json(students);
    } catch (err) {
        return next(err);
    }
});

// Admin only: register student
router.post('/register', requireRole('admin'), validateBody(registerStudentSchema), async (req, res, next) => {
    try {
        const { username, roll, password, grade, section, gender } = req.body;
        const existing = await Student.findOne({ $or: [{ roll }, { username }] });
        if (existing) {
            return res.status(409).json({ message: 'A student with this roll number or username already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const newStudent = new Student({
            username,
            roll,
            password: hashedPassword,
            grade,
            section,
            gender
        });
        await newStudent.save();

        // Notify Class In-Charge (non-fatal if notification fails)
        try {
            const cls = await Class.findOne({ name: grade, section });
            if (cls && cls.teacher_id) {
                await Notification.create({
                    recipient_id: cls.teacher_id,
                    recipient_role: 'teacher',
                    message: `New student ${username} (Roll: ${roll}) has been added to your class ${grade}-${section}.`,
                    type: 'alert'
                });
            }
        } catch (notifErr) {
            console.error('Notification error:', notifErr.message);
        }

        const safeStudent = newStudent.toObject();
        delete safeStudent.password;
        return res.status(201).json({ registered: true, student: safeStudent });
    } catch (err) {
        return next(err);
    }
});

// Admin only: list all students
router.get('/students', requireRole('admin'), async (req, res, next) => {
    try {
        const students = await Student.find();
        return res.json(students);
    } catch (err) {
        return next(err);
    }
});

// Admin or self student: get student by ID
router.get('/student/:id', requireRole('admin', 'student'), async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.user.role === 'student' && req.user.id !== id) {
            return res.status(403).json({ message: 'You can only view your own profile.' });
        }
        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.json(student);
    } catch (err) {
        return next(err);
    }
});

// Admin only: update student
router.put('/student/:id', requireRole('admin'), validateBody(updateStudentSchema), async (req, res, next) => {
    try {
        const { id } = req.params;
        const { username, roll, grade, section, gender } = req.body;
        const updateFields = { username, roll, grade };
        if (section !== undefined) updateFields.section = section;
        if (gender !== undefined) updateFields.gender = gender;

        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            updateFields,
            { new: true, runValidators: true }
        );
        if (!updatedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.json({ updated: true, student: updatedStudent });
    } catch (err) {
        return next(err);
    }
});

// Admin only: delete student
router.delete('/student/:id', requireRole('admin'), async (req, res, next) => {
    try {
        const deletedStudent = await Student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
