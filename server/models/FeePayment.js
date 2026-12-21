const mongoose = require('mongoose');

const FeePaymentSchema = new mongoose.Schema({
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    feeStructure_id: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeStructure', required: true },
    amountPaid: { type: Number, required: true, min: 1 },
    paymentDate: { type: Date, default: Date.now },
    method: { type: String, enum: ['Cash', 'Bank Transfer', 'Cheque', 'UPI'], default: 'Cash' },
    receiptNumber: { type: String, required: true, unique: true },
    referenceNote: { type: String, default: '', trim: true },
    recordedBy: { type: String, default: 'admin' }
}, { timestamps: true });

FeePaymentSchema.index({ student_id: 1, paymentDate: -1 });

module.exports = mongoose.model('FeePayment', FeePaymentSchema);
