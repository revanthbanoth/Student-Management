const express = require('express');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', requireAuth, requireRole('admin'), async (req, res, next) => {
    try {
        const [studentCount, teacherCount, classCount] = await Promise.all([
            Student.countDocuments(),
            Teacher.countDocuments(),
            Class.countDocuments()
        ]);

        return res.json({
            students: studentCount,
            teachers: teacherCount,
            classes: classCount
        });
    } catch (err) {
        return next(err);
    }
});

module.exports = router;
