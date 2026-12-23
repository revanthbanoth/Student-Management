const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const XLSX = require('xlsx');
const PDFDocument = require('pdfkit');

const Student = require('../models/Student');
const Class = require('../models/Class');
const Notification = require('../models/Notification');
const { registerStudentSchema } = require('../validators/schemas');
const {
    activeFilter,
    resolveClassForStudent,
    gradeMatchRegex,
    sectionMatchRegex,
    classStudentFilter,
    isTeacherAssignedToClass
} = require('../services/accessService');
const { formatGradeLabel, normalizeSection, canonicalGradeKey } = require('../utils/gradeUtils');
const { logAudit } = require('../services/auditService');

const buildStudentFilter = ({ search, grade, section, status }) => {
    const filter = activeFilter();
    if (grade) filter.grade = gradeMatchRegex(grade);
    if (section) filter.section = sectionMatchRegex(section);
    if (status) filter.status = status;
    if (search && search.trim()) {
        const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [
            { username: regex },
            { roll: regex },
            { admissionNumber: regex },
            { email: regex }
        ];
    }
    return filter;
};

const listByGrade = async (req, res, next) => {
    try {
        const students = await Student.find(activeFilter({ grade: gradeMatchRegex(req.params.grade) }));
        return res.json(students);
    } catch (err) {
        return next(err);
    }
};

const listByGradeAndSection = async (req, res, next) => {
    try {
        const { grade, section } = req.params;
        const matchedClass = await Class.findOne(activeFilter({
            name: gradeMatchRegex(grade),
            section: sectionMatchRegex(section)
        }));

        if (req.user.role === 'teacher') {
            const allowed = matchedClass && (await isTeacherAssignedToClass(req.user.id, matchedClass));
            if (!allowed) {
                return res.status(403).json({ message: 'You are not assigned to this class section.' });
            }
        }

        const filter = matchedClass
            ? classStudentFilter(matchedClass)
            : activeFilter({ grade: gradeMatchRegex(grade), section: sectionMatchRegex(section) });

        const students = await Student.find(filter).sort({ roll: 1 });
        return res.json(students);
    } catch (err) {
        return next(err);
    }
};

const generateAdmissionNumber = async () => {
    const year = new Date().getFullYear();
    const prefix = `ADM-${year}-`;
    const latest = await Student.findOne({ admissionNumber: new RegExp(`^${prefix}\\d+$`) })
        .sort({ admissionNumber: -1 })
        .select('admissionNumber')
        .lean();

    let nextNum = 1;
    if (latest?.admissionNumber) {
        const parsed = parseInt(latest.admissionNumber.slice(prefix.length), 10);
        if (!Number.isNaN(parsed)) nextNum = parsed + 1;
    }

    let candidate = `${prefix}${String(nextNum).padStart(4, '0')}`;
    while (await Student.exists({ admissionNumber: candidate })) {
        nextNum += 1;
        candidate = `${prefix}${String(nextNum).padStart(4, '0')}`;
    }
    return candidate;
};

const registerStudent = async (req, res, next) => {
    try {
        const { username, roll, password, grade, section, gender, class_id, admissionNumber, ...profile } = req.body;
        const existing = await Student.findOne({ $or: [{ roll }, { username }] });
        if (existing) {
            return res.status(409).json({ message: 'A student with this roll number or username already exists.' });
        }

        const matchedClass = await resolveClassForStudent({ class_id, grade, section });
        const hashedPassword = await bcrypt.hash(password, 12);
        const finalAdmissionNumber = (admissionNumber && String(admissionNumber).trim())
            ? String(admissionNumber).trim()
            : await generateAdmissionNumber();

        const newStudent = await Student.create({
            username,
            roll,
            admissionNumber: finalAdmissionNumber,
            password: hashedPassword,
            class_id: matchedClass ? matchedClass._id : null,
            grade: matchedClass ? matchedClass.name : grade,
            section: matchedClass ? matchedClass.section : section,
            gender,
            ...profile,
            dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth) : null
        });

        try {
            if (matchedClass && matchedClass.teacher_id) {
                await Notification.create({
                    recipient_id: matchedClass.teacher_id,
                    recipient_role: 'teacher',
                    message: `New student ${username} (Roll: ${roll}) has been added to your class ${newStudent.grade}-${newStudent.section}.`,
                    type: 'alert'
                });
            }
        } catch (notifErr) {
            console.error('Notification error:', notifErr.message);
        }

        await logAudit(req, {
            action: 'CREATE',
            entityType: 'Student',
            entityId: newStudent._id,
            details: { username, roll, grade: newStudent.grade, section: newStudent.section }
        });

        const safeStudent = newStudent.toObject();
        delete safeStudent.password;
        return res.status(201).json({ registered: true, student: safeStudent });
    } catch (err) {
        return next(err);
    }
};

const listAllStudents = async (req, res, next) => {
    try {
        const { search, grade, section, status, page, limit } = req.query;
        const filter = buildStudentFilter({ search, grade, section, status });

        if (page || limit) {
            const pageNum = Math.max(Number(page) || 1, 1);
            const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 200);
            const skip = (pageNum - 1) * limitNum;

            const [students, total] = await Promise.all([
                Student.find(filter)
                    .populate('class_id', 'name section')
                    .sort({ grade: 1, section: 1, roll: 1 })
                    .skip(skip)
                    .limit(limitNum),
                Student.countDocuments(filter)
            ]);

            return res.json({
                students,
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.max(Math.ceil(total / limitNum), 1)
            });
        }

        const students = await Student.find(filter)
            .populate('class_id', 'name section')
            .sort({ grade: 1, section: 1, roll: 1 });
        return res.json(students);
    } catch (err) {
        return next(err);
    }
};

const getStudentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (req.user.role === 'student' && req.user.id !== id) {
            return res.status(403).json({ message: 'You can only view your own profile.' });
        }
        const student = await Student.findOne(activeFilter({ _id: id })).populate('class_id', 'name section');
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        return res.json(student);
    } catch (err) {
        return next(err);
    }
};

const updateStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { username, roll, grade, section, gender, class_id, ...profile } = req.body;
        const matchedClass = await resolveClassForStudent({ class_id, grade, section });

        const updateFields = {
            username,
            roll,
            grade: matchedClass ? matchedClass.name : grade,
            ...profile
        };
        if (section !== undefined) updateFields.section = matchedClass ? matchedClass.section : section;
        if (gender !== undefined) updateFields.gender = gender;
        if (matchedClass) updateFields.class_id = matchedClass._id;
        if (profile.dateOfBirth !== undefined) {
            updateFields.dateOfBirth = profile.dateOfBirth ? new Date(profile.dateOfBirth) : null;
        }

        const updatedStudent = await Student.findOneAndUpdate(
            activeFilter({ _id: id }),
            updateFields,
            { new: true, runValidators: true }
        );
        if (!updatedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }

        await logAudit(req, {
            action: 'UPDATE',
            entityType: 'Student',
            entityId: updatedStudent._id,
            details: { username, roll, grade: updatedStudent.grade, section: updatedStudent.section }
        });

        return res.json({ updated: true, student: updatedStudent });
    } catch (err) {
        return next(err);
    }
};

const resetStudentPassword = async (req, res, next) => {
    try {
        const { newPassword } = req.body;
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        const student = await Student.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { password: hashedPassword },
            { new: true }
        );
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        await logAudit(req, {
            action: 'RESET_PASSWORD',
            entityType: 'Student',
            entityId: student._id,
            details: { username: student.username, roll: student.roll }
        });
        return res.json({ reset: true, message: 'Password reset successfully.' });
    } catch (err) {
        return next(err);
    }
};

const promoteStudents = async (req, res, next) => {
    try {
        const { studentIds, targetClassId, targetGrade, targetSection, graduate = false } = req.body;

        if (graduate) {
            const result = await Student.updateMany(
                activeFilter({ _id: { $in: studentIds } }),
                { $set: { status: 'Graduated' } }
            );
            await logAudit(req, {
                action: 'GRADUATE',
                entityType: 'Student',
                details: { count: result.modifiedCount, studentIds }
            });
            return res.json({ promoted: true, count: result.modifiedCount });
        }

        const matchedClass = await resolveClassForStudent({
            class_id: targetClassId,
            grade: targetGrade,
            section: targetSection
        });
        const newGrade = matchedClass ? matchedClass.name : targetGrade;
        const newSection = matchedClass ? matchedClass.section : targetSection;

        if (!newGrade || !newSection) {
            return res.status(400).json({ message: 'Target class (grade and section) is required for promotion.' });
        }

        // Backend guard: prevent promoting students into their exact same current class/section
        const targetStudents = await Student.find(activeFilter({ _id: { $in: studentIds } }))
            .select('_id username roll class_id grade section status');
        const sameClassStudents = targetStudents.filter((s) => {
            if (matchedClass && s.class_id && String(s.class_id) === String(matchedClass._id)) return true;
            return (
                canonicalGradeKey(s.grade) === canonicalGradeKey(newGrade) &&
                normalizeSection(s.section) === normalizeSection(newSection)
            );
        });
        if (sameClassStudents.length > 0) {
            return res.status(400).json({
                message: `Cannot promote student(s) into the same class they are already in (${sameClassStudents.map((s) => s.username).join(', ')}).`
            });
        }

        const result = await Student.updateMany(
            activeFilter({ _id: { $in: studentIds } }),
            {
                $set: {
                    class_id: matchedClass ? matchedClass._id : null,
                    grade: formatGradeLabel(newGrade),
                    section: normalizeSection(newSection),
                    status: 'Active'
                }
            }
        );

        await logAudit(req, {
            action: 'PROMOTE',
            entityType: 'Student',
            details: { count: result.modifiedCount, targetGrade: newGrade, targetSection: newSection }
        });

        return res.json({ promoted: true, count: result.modifiedCount });
    } catch (err) {
        return next(err);
    }
};

const deleteStudent = async (req, res, next) => {
    try {
        const deletedStudent = await Student.findOneAndUpdate(
            activeFilter({ _id: req.params.id }),
            { isDeleted: true, deletedAt: new Date(), status: 'Inactive' },
            { new: true }
        );
        if (!deletedStudent) {
            return res.status(404).json({ message: 'Student not found' });
        }

        await logAudit(req, {
            action: 'DELETE',
            entityType: 'Student',
            entityId: deletedStudent._id,
            details: { username: deletedStudent.username, roll: deletedStudent.roll, softDelete: true }
        });

        return res.json({ deleted: true });
    } catch (err) {
        return next(err);
    }
};

const importPreview = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload a CSV or Excel file.' });
        }

        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });

        if (rawRows.length === 0) {
            return res.status(400).json({ message: 'The uploaded file has no data rows.' });
        }

        const existingStudents = await Student.find({}).select('username roll');
        const existingRolls = new Set(existingStudents.map((s) => String(s.roll).toLowerCase()));
        const existingUsernames = new Set(existingStudents.map((s) => String(s.username).toLowerCase()));
        const seenRolls = new Set();
        const seenUsernames = new Set();

        const validRows = [];
        const errors = [];

        rawRows.forEach((raw, idx) => {
            const rowNum = idx + 2; // Header is row 1
            const providedPassword = String(raw.password || raw.Password || '').trim();
            const generatedTemp = !providedPassword;
            const tempPassword = providedPassword || `CN-${crypto.randomBytes(4).toString('hex')}`;

            const candidate = {
                username: String(raw.username || raw.Username || raw.name || raw.Name || '').trim(),
                roll: String(raw.roll || raw.Roll || raw.rollNo || '').trim(),
                password: tempPassword,
                grade: formatGradeLabel(raw.grade || raw.Grade || raw.class || ''),
                section: normalizeSection(raw.section || raw.Section || ''),
                gender: String(raw.gender || raw.Gender || '').trim(),
                contact: String(raw.contact || raw.Contact || '').trim(),
                email: String(raw.email || raw.Email || '').trim(),
                address: String(raw.address || raw.Address || '').trim()
            };

            const parsed = registerStudentSchema.safeParse(candidate);
            if (!parsed.success) {
                errors.push({
                    row: rowNum,
                    roll: candidate.roll,
                    error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
                });
                return;
            }

            const rKey = candidate.roll.toLowerCase();
            const uKey = candidate.username.toLowerCase();
            if (existingRolls.has(rKey) || seenRolls.has(rKey)) {
                errors.push({ row: rowNum, roll: candidate.roll, error: `Duplicate roll number "${candidate.roll}"` });
                return;
            }
            if (existingUsernames.has(uKey) || seenUsernames.has(uKey)) {
                errors.push({ row: rowNum, roll: candidate.roll, error: `Duplicate username "${candidate.username}"` });
                return;
            }

            seenRolls.add(rKey);
            seenUsernames.add(uKey);
            validRows.push({ row: rowNum, data: parsed.data, generatedTemp });
        });

        return res.json({
            totalRows: rawRows.length,
            validCount: validRows.length,
            errorCount: errors.length,
            validRows,
            errors
        });
    } catch (err) {
        return next(err);
    }
};

const importCommit = async (req, res, next) => {
    try {
        const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
        if (rows.length === 0) {
            return res.status(400).json({ message: 'No valid rows provided to import.' });
        }

        const classes = await Class.find(activeFilter());
        const classMap = new Map(classes.map((c) => [`${c.name}::${c.section}`, c._id]));

        let imported = 0;
        const skipped = [];
        const issuedCredentials = [];

        for (const item of rows) {
            const payload = item.data || item;
            const parsed = registerStudentSchema.safeParse(payload);
            if (!parsed.success) {
                skipped.push({ roll: payload?.roll || '?', reason: 'Validation failed' });
                continue;
            }
            const data = parsed.data;
            const exists = await Student.findOne({ $or: [{ roll: data.roll }, { username: data.username }] });
            if (exists) {
                skipped.push({ roll: data.roll, reason: 'Already exists' });
                continue;
            }
            const tempPassword = item.generatedTemp ? `CN-${crypto.randomBytes(4).toString('hex')}` : data.password;
            const hashedPassword = await bcrypt.hash(tempPassword, 12);
            const matchedClassId = classMap.get(`${data.grade}::${data.section}`) || null;
            const admissionNumber = await generateAdmissionNumber();
            await Student.create({
                ...data,
                grade: formatGradeLabel(data.grade),
                section: normalizeSection(data.section),
                admissionNumber,
                password: hashedPassword,
                mustChangePassword: Boolean(item.generatedTemp),
                class_id: matchedClassId
            });
            if (item.generatedTemp) {
                issuedCredentials.push({
                    username: data.username,
                    roll: data.roll,
                    temporaryPassword: tempPassword
                });
            }
            imported++;
        }

        await logAudit(req, {
            action: 'BULK_IMPORT',
            entityType: 'Student',
            details: { imported, skippedCount: skipped.length }
        });

        return res.status(201).json({ imported, skipped, issuedCredentials });
    } catch (err) {
        return next(err);
    }
};

const exportExcel = async (req, res, next) => {
    try {
        const filter = buildStudentFilter(req.query);
        const students = await Student.find(filter).sort({ grade: 1, section: 1, roll: 1 });
        const rows = students.map((s) => ({
            Roll: s.roll,
            Username: s.username,
            Grade: s.grade,
            Section: s.section || '',
            Gender: s.gender,
            Status: s.status || 'Active',
            Contact: s.contact || '',
            Email: s.email || '',
            Address: s.address || '',
            AdmissionNo: s.admissionNumber || ''
        }));

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Students');
        const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="students.xlsx"');
        return res.send(buffer);
    } catch (err) {
        return next(err);
    }
};

const exportPdf = async (req, res, next) => {
    try {
        const filter = buildStudentFilter(req.query);
        const students = await Student.find(filter).sort({ grade: 1, section: 1, roll: 1 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="students.pdf"');

        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        doc.pipe(res);

        doc.fontSize(18).text('Student Directory', { align: 'center' });
        doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString()} | Total Students: ${students.length}`, { align: 'center' });
        doc.moveDown(1.5);

        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Roll', 40, doc.y, { continued: true, width: 70 });
        doc.text('Name', 110, doc.y - 12, { continued: true, width: 140 });
        doc.text('Class', 250, doc.y - 12, { continued: true, width: 80 });
        doc.text('Gender', 330, doc.y - 12, { continued: true, width: 70 });
        doc.text('Status', 400, doc.y - 12, { width: 100 });
        doc.moveDown(0.5);
        doc.moveTo(40, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        doc.font('Helvetica').fontSize(9);
        for (const s of students) {
            if (doc.y > 760) doc.addPage();
            const y = doc.y;
            doc.text(s.roll || '-', 40, y, { width: 70 });
            doc.text(s.username || '-', 110, y, { width: 140 });
            doc.text(`${s.grade || ''}-${s.section || ''}`, 250, y, { width: 80 });
            doc.text(s.gender || '-', 330, y, { width: 70 });
            doc.text(s.status || 'Active', 400, y, { width: 100 });
            doc.moveDown(0.6);
        }

        doc.end();
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listByGrade,
    listByGradeAndSection,
    registerStudent,
    listAllStudents,
    getStudentById,
    updateStudent,
    resetStudentPassword,
    promoteStudents,
    deleteStudent,
    importPreview,
    importCommit,
    exportExcel,
    exportPdf
};
