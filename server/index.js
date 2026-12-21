const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const router = require('./routes/router');
const Admin = require('./models/Admin');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Trust Render/reverse proxy so req.protocol reflects https
app.set('trust proxy', 1);

let loggedFirstRequest = false;
app.use((req, res, next) => {
    if (!loggedFirstRequest) {
        loggedFirstRequest = true;
        console.log(`First incoming request: ${req.method} ${req.originalUrl}`);
    }
    next();
});

// Fast health and root endpoints before body parsing / CORS / route mounts
app.get('/', (req, res) => {
    res.status(200).send('Welcome to the Student Management System API');
});

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        dbConnected: mongoose.connection.readyState === 1
    });
});

app.use(express.json());
app.use(cors({
    origin: process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/+$/, ''))
        : '*'
}));

// Routes
app.use('/auth', router);
app.use('/student', require('./routes/student'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/teacher', require('./routes/teacher'));
app.use('/class', require('./routes/class'));
app.use('/academic', require('./routes/academic'));
app.use('/notification', require('./routes/notification'));
app.use('/exam', require('./routes/exam'));

// Serve uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Database Connection
if (!process.env.MONGO_URI) {
    console.error('MONGO_URI environment variable is not set.');
} else {
    mongoose.connect(process.env.MONGO_URI)
        .then(async () => {
            console.log('Connected to MongoDB');

            // Seed Admin if not exists
            const adminCount = await Admin.countDocuments();
            if (adminCount === 0) {
                const newAdmin = new Admin({
                    username: 'admin',
                    password: 'admin123'
                });
                await newAdmin.save();
                console.log("Default Admin Created: admin / admin123");
            }
        })
        .catch(err => console.error('MongoDB connection error:', err));
}

const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});

// Recommended by Render to prevent 502s with the load balancer keep-alive timeout
server.keepAliveTimeout = 120000;
server.headersTimeout = 120000;
