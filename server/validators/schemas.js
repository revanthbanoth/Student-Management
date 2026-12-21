const { z } = require('zod');

const loginSchema = z.object({
    username: z.string().trim().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
    role: z.enum(['admin', 'teacher', 'student'])
});

const guardianSchema = z.object({
    name: z.string().trim().max(100).optional(),
    phone: z.string().trim().max(30).optional(),
    relation: z.string().trim().max(50).optional()
});

const registerStudentSchema = z.object({
    username: z.string().trim().min(2).max(100),
    roll: z.string().trim().min(1).max(50),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    grade: z.string().trim().min(1).max(50),
    section: z.string().trim().min(1).max(20),
    gender: z.enum(['Male', 'Female', 'Other']),
    class_id: z.string().trim().optional().nullable(),
    admissionNumber: z.string().trim().max(50).optional(),
    dateOfBirth: z.string().trim().optional().nullable(),
    photoUrl: z.string().trim().url().optional().nullable(),
    email: z.string().trim().email().optional().or(z.literal('')),
    contact: z.string().trim().max(30).optional(),
    address: z.string().trim().max(500).optional(),
    guardian: guardianSchema.optional(),
    status: z.enum(['Active', 'Inactive', 'Graduated', 'Transferred']).optional()
});

const updateStudentSchema = z.object({
    username: z.string().trim().min(2).max(100),
    roll: z.string().trim().min(1).max(50),
    grade: z.string().trim().min(1).max(50),
    section: z.string().trim().min(1).max(20).optional(),
    gender: z.enum(['Male', 'Female', 'Other']).optional(),
    class_id: z.string().trim().optional().nullable(),
    admissionNumber: z.string().trim().max(50).optional(),
    dateOfBirth: z.string().trim().optional().nullable(),
    photoUrl: z.string().trim().url().optional().nullable(),
    email: z.string().trim().email().optional().or(z.literal('')),
    contact: z.string().trim().max(30).optional(),
    address: z.string().trim().max(500).optional(),
    guardian: guardianSchema.optional(),
    status: z.enum(['Active', 'Inactive', 'Graduated', 'Transferred']).optional()
});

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

const createClassSchema = z.object({
    name: z.string().trim().min(1).max(50),
    section: z.string().trim().min(1).max(20),
    teacher_id: z.string().trim().min(1)
});

const attendanceSchema = z.object({
    student_id: z.string().trim().min(1),
    class_id: z.string().trim().min(1),
    date: z.string().trim().min(1),
    period: z.union([z.number().int().min(1).max(6), z.string().regex(/^[1-6]$/)]),
    status: z.enum(['Present', 'Absent'])
});

const markSchema = z.object({
    student_id: z.string().trim().min(1),
    subject: z.string().trim().min(1).max(100),
    score: z.number().min(0).max(1000),
    max_score: z.number().min(1).max(1000).optional(),
    exam_type: z.string().trim().min(1).max(100)
});

const createExamSchema = z.object({
    title: z.string().trim().min(1).max(150),
    description: z.string().max(2000).optional(),
    startDate: z.string().trim().min(1),
    endDate: z.string().trim().min(1),
    timetable: z.array(z.object({
        subject: z.string().trim().min(1),
        date: z.string().trim().min(1),
        time: z.string().trim().min(1)
    })).default([])
});

const blockSchema = z.object({
    studentId: z.string().trim().min(1),
    action: z.enum(['block', 'unblock'])
});

const sendNotificationSchema = z.object({
    recipient_role: z.enum(['teacher', 'student', 'all-teachers', 'all-students', 'grade-students', 'class-students']),
    recipient_id: z.string().trim().optional().nullable(),
    message: z.string().trim().min(1, 'Message is required').max(3000),
    type: z.string().trim().max(50).optional(),
    target_grade: z.string().trim().max(50).optional().nullable(),
    target_class_id: z.string().trim().optional().nullable()
});

const academicYearSchema = z.object({
    name: z.string().trim().min(4).max(30),
    startDate: z.string().trim().min(1),
    endDate: z.string().trim().min(1),
    isCurrent: z.boolean().optional()
});

const subjectSchema = z.object({
    name: z.string().trim().min(1).max(100),
    code: z.string().trim().min(1).max(30),
    description: z.string().max(500).optional()
});

const assignmentSchema = z.object({
    teacher_id: z.string().trim().min(1),
    class_id: z.string().trim().min(1),
    subject_id: z.string().trim().min(1),
    academicYear_id: z.string().trim().min(1)
});

const resetPasswordSchema = z.object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters')
});

const promoteStudentsSchema = z.object({
    studentIds: z.array(z.string().trim().min(1)).min(1, 'Select at least one student'),
    targetClassId: z.string().trim().optional().nullable(),
    targetGrade: z.string().trim().optional(),
    targetSection: z.string().trim().optional(),
    graduate: z.boolean().optional()
});

const bulkAttendanceSchema = z.object({
    class_id: z.string().trim().min(1),
    date: z.string().trim().min(1),
    records: z.array(z.object({
        student_id: z.string().trim().min(1),
        period: z.number().int().min(1).max(6),
        status: z.enum(['Present', 'Absent'])
    })).min(1)
});

const bulkMarksSchema = z.object({
    class_id: z.string().trim().optional(),
    subject: z.string().trim().min(1).max(100),
    exam_type: z.string().trim().min(1).max(100),
    max_score: z.number().min(1).max(1000).optional(),
    entries: z.array(z.object({
        student_id: z.string().trim().min(1),
        score: z.number().min(0).max(1000)
    })).min(1)
});

const timetableSchema = z.object({
    class_id: z.string().trim().min(1),
    teacher_id: z.string().trim().min(1),
    subject_id: z.string().trim().min(1),
    dayOfWeek: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
    period: z.number().int().min(1).max(6),
    startTime: z.string().trim().min(1).max(20),
    endTime: z.string().trim().min(1).max(20)
});

const homeworkSchema = z.object({
    class_id: z.string().trim().min(1),
    subject: z.string().trim().max(100).optional(),
    title: z.string().trim().min(1).max(150),
    description: z.string().max(3000).optional(),
    dueDate: z.string().trim().min(1)
});

const schoolSettingsSchema = z.object({
    schoolName: z.string().trim().min(1).max(150),
    subtitle: z.string().trim().max(200).optional(),
    address: z.string().trim().max(300).optional(),
    logoUrl: z.string().trim().optional(),
    examCentre: z.string().trim().max(200).optional()
});

const leaveRequestSchema = z.object({
    fromDate: z.string().trim().min(1),
    toDate: z.string().trim().min(1),
    reason: z.string().trim().min(3).max(1000)
});

const reviewLeaveSchema = z.object({
    status: z.enum(['Approved', 'Rejected']),
    reviewNote: z.string().trim().max(500).optional()
});

const feeStructureSchema = z.object({
    name: z.string().trim().min(1).max(120),
    grade: z.string().trim().min(1).max(50),
    academicYear_id: z.string().trim().optional().nullable(),
    amount: z.number().positive(),
    dueDate: z.string().trim().min(1),
    description: z.string().max(500).optional()
});

const feePaymentSchema = z.object({
    student_id: z.string().trim().min(1),
    feeStructure_id: z.string().trim().min(1),
    amountPaid: z.number().positive(),
    paymentDate: z.string().trim().optional(),
    method: z.enum(['Cash', 'Bank Transfer', 'Cheque', 'UPI']).default('Cash'),
    referenceNote: z.string().trim().max(200).optional()
});

const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters')
});

const forgotPasswordSchema = z.object({
    identifier: z.string().trim().min(1, 'Username, roll number, or email is required'),
    role: z.enum(['admin', 'teacher', 'student'])
});

const resetWithTokenSchema = z.object({
    token: z.string().trim().min(1),
    role: z.enum(['admin', 'teacher', 'student']),
    newPassword: z.string().min(6, 'New password must be at least 6 characters')
});

module.exports = {
    loginSchema,
    registerStudentSchema,
    updateStudentSchema,
    registerTeacherSchema,
    updateTeacherSchema,
    createClassSchema,
    attendanceSchema,
    markSchema,
    createExamSchema,
    blockSchema,
    sendNotificationSchema,
    academicYearSchema,
    subjectSchema,
    assignmentSchema,
    resetPasswordSchema,
    promoteStudentsSchema,
    bulkAttendanceSchema,
    bulkMarksSchema,
    timetableSchema,
    homeworkSchema,
    schoolSettingsSchema,
    leaveRequestSchema,
    reviewLeaveSchema,
    feeStructureSchema,
    feePaymentSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetWithTokenSchema
};
