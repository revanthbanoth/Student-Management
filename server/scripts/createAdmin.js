const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Admin = require('../models/Admin');

const run = async () => {
    const { MONGO_URI, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

    if (!MONGO_URI) {
        throw new Error('MONGO_URI is required in environment variables.');
    }
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
        throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set in environment variables.');
    }
    if (ADMIN_PASSWORD.length < 8) {
        throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
    }

    await mongoose.connect(MONGO_URI);

    const existing = await Admin.findOne({ username: ADMIN_USERNAME });
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    if (existing) {
        existing.password = hashedPassword;
        await existing.save();
        console.log(`Updated password for existing admin "${ADMIN_USERNAME}".`);
    } else {
        await Admin.create({
            username: ADMIN_USERNAME,
            password: hashedPassword
        });
        console.log(`Created admin account "${ADMIN_USERNAME}".`);
    }
};

run()
    .then(() => process.exit(0))
    .catch((err) => {
        console.error('createAdmin failed:', err.message);
        process.exit(1);
    })
    .finally(() => mongoose.disconnect().catch(() => {}));
