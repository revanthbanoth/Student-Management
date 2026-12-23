const crypto = require('crypto');
const PDFDocument = require('pdfkit');

const FeeStructure = require('../models/FeeStructure');
const FeePayment = require('../models/FeePayment');
const Student = require('../models/Student');
const Notification = require('../models/Notification');
const SchoolSettings = require('../models/SchoolSettings');
const { activeFilter, gradeMatchRegex } = require('../services/accessService');
const { formatGradeLabel } = require('../utils/gradeUtils');
const { logAudit } = require('../services/auditService');

const listStructures = async (req, res, next) => {
    try {
        const filter = activeFilter();
        if (req.query.grade) filter.grade = gradeMatchRegex(req.query.grade);
        const structures = await FeeStructure.find(filter).sort({ dueDate: -1 });
        return res.json(structures);
    } catch (err) {
        return next(err);
    }
};

const createStructure = async (req, res, next) => {
    try {
        const canonicalGrade = formatGradeLabel(req.body.grade);
        const nameRegex = new RegExp(`^\\s*${String(req.body.name || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');

        // Prevent duplicate fee structure for same name + canonical grade + academic year
        const duplicate = await FeeStructure.findOne(activeFilter({
            name: nameRegex,
            grade: gradeMatchRegex(canonicalGrade),
            academicYear_id: req.body.academicYear_id || null
        }));
        if (duplicate) {
            return res.status(409).json({
                message: `A fee structure named "${req.body.name}" already exists for ${canonicalGrade}.`
            });
        }

        const structure = await FeeStructure.create({
            ...req.body,
            grade: canonicalGrade,
            dueDate: new Date(req.body.dueDate)
        });
        await logAudit(req, { action: 'CREATE', entityType: 'FeeStructure', entityId: structure._id, details: { name: structure.name, grade: structure.grade, amount: structure.amount } });
        return res.status(201).json({ created: true, structure });
    } catch (err) {
        return next(err);
    }
};

const deleteStructure = async (req, res, next) => {
    try {
        const deleted = await FeeStructure.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date() },
            { new: true }
        );
        if (!deleted) return res.status(404).json({ message: 'Fee structure not found' });
        await logAudit(req, { action: 'DELETE', entityType: 'FeeStructure', entityId: deleted._id, details: { softDelete: true } });
        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

const recordPayment = async (req, res, next) => {
    try {
        const { student_id, feeStructure_id, amountPaid, paymentDate, method, referenceNote = '' } = req.body;
        const [student, structure] = await Promise.all([
            Student.findOne(activeFilter({ _id: student_id })),
            FeeStructure.findOne(activeFilter({ _id: feeStructure_id }))
        ]);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        if (!structure) return res.status(404).json({ message: 'Fee structure not found' });

        if (amountPaid <= 0) {
            return res.status(400).json({ message: 'Payment amount must be greater than zero.' });
        }

        // Guard against accidental double-submission of the exact same payment within 60 seconds
        const recentDuplicate = await FeePayment.findOne({
            student_id,
            feeStructure_id,
            amountPaid,
            method,
            createdAt: { $gte: new Date(Date.now() - 60 * 1000) }
        });
        if (recentDuplicate) {
            return res.status(409).json({
                message: `Duplicate payment detected (Receipt: ${recentDuplicate.receiptNumber}). Please wait a moment before recording another identical payment.`
            });
        }

        const receiptNumber = `RCP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const payment = await FeePayment.create({
            student_id,
            feeStructure_id,
            amountPaid,
            paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
            method,
            receiptNumber,
            referenceNote,
            recordedBy: `${req.user.username} (${req.user.role})`
        });

        await Notification.create({
            recipient_role: 'student',
            recipient_id: student._id,
            message: `Fee payment received: ₹${amountPaid} for ${structure.name}. Receipt: ${receiptNumber}.`,
            type: 'info'
        }).catch(() => {});

        await logAudit(req, { action: 'PAYMENT', entityType: 'FeePayment', entityId: payment._id, details: { receiptNumber, amountPaid, student: student.roll } });
        return res.status(201).json({ recorded: true, payment });
    } catch (err) {
        return next(err);
    }
};

const getStudentFees = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        if (req.user.role === 'student' && req.user.id !== studentId) {
            return res.status(403).json({ message: 'You can only view your own fee details.' });
        }
        const student = await Student.findOne(activeFilter({ _id: studentId }));
        if (!student) return res.status(404).json({ message: 'Student not found' });

        const [structures, payments] = await Promise.all([
            FeeStructure.find(activeFilter({ grade: gradeMatchRegex(student.grade) })).sort({ dueDate: 1 }),
            FeePayment.find({ student_id: student._id }).populate('feeStructure_id', 'name amount grade').sort({ paymentDate: -1 })
        ]);

        const totalDue = structures.reduce((sum, s) => sum + Number(s.amount || 0), 0);
        const totalPaid = payments.reduce((sum, p) => sum + Number(p.amountPaid || 0), 0);
        const balance = Math.max(totalDue - totalPaid, 0);

        return res.json({
            student: { _id: student._id, username: student.username, roll: student.roll, grade: student.grade, section: student.section },
            structures,
            payments,
            summary: { totalDue, totalPaid, balance }
        });
    } catch (err) {
        return next(err);
    }
};

const getReceiptPdf = async (req, res, next) => {
    try {
        const payment = await FeePayment.findById(req.params.paymentId)
            .populate('student_id', 'username roll grade section')
            .populate('feeStructure_id', 'name amount');
        if (!payment) return res.status(404).json({ message: 'Receipt not found' });

        if (req.user.role === 'student' && String(payment.student_id?._id) !== req.user.id) {
            return res.status(403).json({ message: 'You can only view your own receipts.' });
        }

        const settings = await SchoolSettings.findOne({ key: 'default' });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${payment.receiptNumber}.pdf"`);

        const doc = new PDFDocument({ margin: 50, size: 'A5' });
        doc.pipe(res);

        doc.fontSize(16).text(settings?.schoolName || 'Campus Nexus High School', { align: 'center' });
        doc.fontSize(9).text(settings?.address || '', { align: 'center' });
        doc.moveDown(0.8);
        doc.fontSize(13).text('FEE PAYMENT RECEIPT', { align: 'center', underline: true });
        doc.moveDown(1.2);

        doc.fontSize(10);
        doc.text(`Receipt No: ${payment.receiptNumber}`);
        doc.text(`Payment Date: ${new Date(payment.paymentDate).toLocaleDateString()}`);
        doc.moveDown(0.6);
        doc.text(`Student Name: ${payment.student_id?.username || '-'}`);
        doc.text(`Roll Number: ${payment.student_id?.roll || '-'}`);
        doc.text(`Class: ${payment.student_id?.grade || '-'} - ${payment.student_id?.section || '-'}`);
        doc.moveDown(0.6);
        doc.text(`Fee Head: ${payment.feeStructure_id?.name || '-'}`);
        doc.text(`Payment Method: ${payment.method}`);
        if (payment.referenceNote) doc.text(`Reference: ${payment.referenceNote}`);
        doc.moveDown(0.8);
        doc.fontSize(12).text(`Amount Paid: INR ${payment.amountPaid}`, { bold: true });
        doc.moveDown(1.5);
        doc.fontSize(9).text(`Recorded by: ${payment.recordedBy}`, { align: 'right' });

        doc.end();
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listStructures,
    createStructure,
    deleteStructure,
    recordPayment,
    getStudentFees,
    getReceiptPdf
};
