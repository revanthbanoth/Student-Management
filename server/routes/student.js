const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { spreadsheetUpload } = require('../middleware/upload');
const {
    registerStudentSchema,
    updateStudentSchema,
    resetPasswordSchema,
    promoteStudentsSchema
} = require('../validators/schemas');
const studentController = require('../controllers/studentController');

const router = express.Router();
router.use(requireAuth);

router.get('/export/excel', requireRole('admin'), studentController.exportExcel);
router.get('/export/pdf', requireRole('admin'), studentController.exportPdf);
router.post('/import/preview', requireRole('admin'), spreadsheetUpload.single('file'), studentController.importPreview);
router.post('/import/commit', requireRole('admin'), studentController.importCommit);
router.post('/promote', requireRole('admin'), validateBody(promoteStudentsSchema), studentController.promoteStudents);

router.get('/students/grade/:grade', requireRole('admin'), studentController.listByGrade);
router.get('/students/grade/:grade/section/:section', requireRole('admin', 'teacher'), studentController.listByGradeAndSection);
router.post('/register', requireRole('admin'), validateBody(registerStudentSchema), studentController.registerStudent);
router.get('/students', requireRole('admin'), studentController.listAllStudents);
router.get('/student/:id', requireRole('admin', 'student'), studentController.getStudentById);
router.put('/student/:id/reset-password', requireRole('admin'), validateBody(resetPasswordSchema), studentController.resetStudentPassword);
router.put('/student/:id', requireRole('admin'), validateBody(updateStudentSchema), studentController.updateStudent);
router.delete('/student/:id', requireRole('admin'), studentController.deleteStudent);

module.exports = router;
