const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const { activeFilter } = require('../services/accessService');

const getStats = async (req, res, next) => {
    try {
        const [studentCount, teacherCount, classCount] = await Promise.all([
            Student.countDocuments(activeFilter()),
            Teacher.countDocuments(activeFilter()),
            Class.countDocuments(activeFilter())
        ]);

        return res.json({
            students: studentCount,
            teachers: teacherCount,
            classes: classCount
        });
    } catch (err) {
        return next(err);
    }
};

module.exports = { getStats };
