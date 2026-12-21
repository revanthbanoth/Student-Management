const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { academicYearSchema } = require('../validators/schemas');
const academicYearController = require('../controllers/academicYearController');

const router = express.Router();
router.use(requireAuth);

router.get('/', requireRole('admin', 'teacher', 'student'), academicYearController.listAcademicYears);
router.post('/', requireRole('admin'), validateBody(academicYearSchema), academicYearController.createAcademicYear);
router.put('/:id/current', requireRole('admin'), academicYearController.setCurrentAcademicYear);
router.delete('/:id', requireRole('admin'), academicYearController.deleteAcademicYear);

module.exports = router;
