const express = require('express');
const { z } = require('zod');

const Class = require('../models/Class');
const Notification = require('../models/Notification');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

const createClassSchema = z.object({
    name: z.string().trim().min(1).max(50),
    section: z.string().trim().min(1).max(20),
    teacher_id: z.string().trim().min(1)
});

router.use(requireAuth);

router.post('/create', requireRole('admin'), validateBody(createClassSchema), async (req, res, next) => {
    try {
        const { name, section, teacher_id } = req.body;
        const existingClass = await Class.findOne({ name, section });
        if (existingClass) {
            return res.status(409).json({ message: 'Class/Section already exists assigned to a teacher.' });
        }

        const newClass = await Class.create({ name, section, teacher_id });

        try {
            await Notification.create({
                recipient_id: teacher_id,
                recipient_role: 'teacher',
                message: `Congratulations! You have been assigned as the Class In-Charge for Class ${name} - Section ${section}.`,
                type: 'alert'
            });
        } catch (notifErr) {
            console.error('Notification error:', notifErr.message);
        }

        return res.status(201).json({ created: true, class: newClass });
    } catch (err) {
        return next(err);
    }
});

router.get('/classes', requireRole('admin'), async (req, res, next) => {
    try {
        const classes = await Class.find().populate('teacher_id', 'username');
        return res.json(classes);
    } catch (err) {
        return next(err);
    }
});

router.get('/class/teacher/:id', requireRole('admin', 'teacher'), async (req, res, next) => {
    try {
        if (req.user.role === 'teacher' && req.user.id !== req.params.id) {
            return res.status(403).json({ message: 'You can only view your own assigned classes.' });
        }
        const classes = await Class.find({ teacher_id: req.params.id });
        return res.json(classes);
    } catch (err) {
        return next(err);
    }
});

router.get('/class/:id', requireRole('admin', 'teacher'), async (req, res, next) => {
    try {
        const cls = await Class.findById(req.params.id);
        if (!cls) {
            return res.status(404).json({ message: 'Class not found' });
        }
        if (req.user.role === 'teacher' && String(cls.teacher_id) !== req.user.id) {
            return res.status(403).json({ message: 'You are not assigned to this class.' });
        }
        return res.json(cls);
    } catch (err) {
        return next(err);
    }
});

router.delete('/class/:id', requireRole('admin'), async (req, res, next) => {
    try {
        const deleted = await Class.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Class not found' });
        }
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
