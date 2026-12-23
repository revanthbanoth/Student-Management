/**
 * Idempotent migration: normalizes grade labels & sections across Student, Class, and FeeStructure.
 * Always run with --dry-run first and take a MongoDB Atlas backup before executing on production!
 *
 * Usage:
 *   node scripts/migrateCanonicalGrades.js --dry-run
 *   node scripts/migrateCanonicalGrades.js
 */
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Student = require('../models/Student');
const Class = require('../models/Class');
const FeeStructure = require('../models/FeeStructure');
const { formatGradeLabel, normalizeSection } = require('../utils/gradeUtils');

const isDryRun = process.argv.includes('--dry-run');

const run = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is required.');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to DB "${mongoose.connection.name}" (mode: ${isDryRun ? 'DRY RUN' : 'APPLY'})`);

    let studentUpdates = 0;
    const students = await Student.find({});
    for (const s of students) {
        const nextGrade = formatGradeLabel(s.grade);
        const nextSection = s.section ? normalizeSection(s.section) : s.section;
        if (nextGrade !== s.grade || nextSection !== s.section) {
            studentUpdates++;
            console.log(`  Student ${s.roll}: "${s.grade}"/"${s.section}" -> "${nextGrade}"/"${nextSection}"`);
            if (!isDryRun) {
                s.grade = nextGrade;
                s.section = nextSection;
                await s.save();
            }
        }
    }

    let feeUpdates = 0;
    const fees = await FeeStructure.find({});
    for (const f of fees) {
        const nextGrade = formatGradeLabel(f.grade);
        if (nextGrade !== f.grade) {
            feeUpdates++;
            console.log(`  FeeStructure "${f.name}": "${f.grade}" -> "${nextGrade}"`);
            if (!isDryRun) {
                f.grade = nextGrade;
                await f.save();
            }
        }
    }

    let classUpdates = 0;
    const classes = await Class.find({});
    for (const c of classes) {
        const nextName = formatGradeLabel(c.name);
        const nextSection = normalizeSection(c.section);
        if (nextName !== c.name || nextSection !== c.section) {
            classUpdates++;
            console.log(`  Class "${c.name}-${c.section}" -> "${nextName}-${nextSection}"`);
            if (!isDryRun) {
                const exists = await Class.exists({ name: nextName, section: nextSection, _id: { $ne: c._id }, isDeleted: false });
                if (!exists) {
                    c.name = nextName;
                    c.section = nextSection;
                    await c.save();
                } else {
                    console.log(`    Skipped (target "${nextName}-${nextSection}" already exists)`);
                }
            }
        }
    }

    console.log(`\nSummary (${isDryRun ? 'DRY RUN' : 'APPLIED'}): students=${studentUpdates}, feeStructures=${feeUpdates}, classes=${classUpdates}`);
};

run()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('Migration failed:', err.message);
        process.exit(1);
    })
    .finally(() => mongoose.disconnect().catch(() => {}));
