const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Admin = require('../models/Admin');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

const isBcryptHash = (value) =>
    typeof value === 'string' && /^\$2[aby]\$\d{2}\$.{53}$/.test(value);

const migrateCollection = async (Model, label, dryRun) => {
    const docs = await Model.find({}).select('+password');
    let migrated = 0;
    let skipped = 0;

    for (const doc of docs) {
        if (isBcryptHash(doc.password)) {
            skipped++;
            continue;
        }
        migrated++;
        if (!dryRun) {
            doc.password = await bcrypt.hash(doc.password, 12);
            await doc.save();
        }
    }

    console.log(`${label}: ${migrated} ${dryRun ? 'would be hashed' : 'hashed'}, ${skipped} already hashed.`);
};

const run = async () => {
    const dryRun = process.argv.includes('--dry-run');
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is required in environment variables.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to MongoDB (${mongoose.connection.name})${dryRun ? ' [DRY RUN]' : ''}`);

    await migrateCollection(Admin, 'Admins', dryRun);
    await migrateCollection(Teacher, 'Teachers', dryRun);
    await migrateCollection(Student, 'Students', dryRun);
};

run()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('migratePasswords failed:', err.message);
        process.exit(1);
    })
    .finally(() => mongoose.disconnect().catch(() => {}));
