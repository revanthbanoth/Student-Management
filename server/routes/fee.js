const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { feeStructureSchema, feePaymentSchema } = require('../validators/schemas');
const feeController = require('../controllers/feeController');

const router = express.Router();
router.use(requireAuth);

router.get('/structure', requireRole('admin', 'teacher', 'student'), feeController.listStructures);
router.post('/structure', requireRole('admin'), validateBody(feeStructureSchema), feeController.createStructure);
router.delete('/structure/:id', requireRole('admin'), feeController.deleteStructure);

router.post('/payment', requireRole('admin'), validateBody(feePaymentSchema), feeController.recordPayment);
router.get('/student/:studentId', requireRole('admin', 'student'), feeController.getStudentFees);
router.get('/receipt/:paymentId', requireRole('admin', 'student'), feeController.getReceiptPdf);

module.exports = router;
