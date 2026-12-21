const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

dotenv.config();

const router = require('./routes/router');
const { csrfProtection } = require('./middleware/csrf');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Trust Render/reverse proxy so secure cookies and req.protocol reflect https
app.set('trust proxy', 1);

let loggedFirstRequest = false;
app.use((req, res, next) => {
    if (!loggedFirstRequest) {
        loggedFirstRequest = true;
        console.log(`First incoming request: ${req.method} ${req.originalUrl}`);
    }
    next();
});

// Fast health and root endpoints before auth/CORS/body parsing
app.get('/', (req, res) => {
    res.status(200).send('Welcome to the Student Management System API');
});

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        dbConnected: mongoose.connection.readyState === 1
    });
});

// Security headers
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Strict CORS with credentials for HTTP-only cookies
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow server-to-server / curl requests with no Origin header
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        const err = new Error(`Origin ${origin} is not allowed by CORS`);
        err.statusCode = 403;
        return callback(err);
    },
    credentials: true
}));

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(csrfProtection);

// Routes
app.use('/auth', router);
app.use('/student', require('./routes/student'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/teacher', require('./routes/teacher'));
app.use('/class', require('./routes/class'));
app.use('/academic', require('./routes/academic'));
app.use('/notification', require('./routes/notification'));
app.use('/exam', require('./routes/exam'));
app.use('/academic-year', require('./routes/academicYear'));
app.use('/subject', require('./routes/subject'));
app.use('/assignment', require('./routes/assignment'));
app.use('/audit', require('./routes/audit'));
app.use('/homework', require('./routes/homework'));
app.use('/timetable', require('./routes/timetable'));
app.use('/settings', require('./routes/settings'));
app.use('/leave', require('./routes/leave'));
app.use('/fee', require('./routes/fee'));

// 404 & central error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Database Connection (no default admin auto-seeding — use server/scripts/createAdmin.js)
if (!process.env.MONGO_URI) {
    console.error('MONGO_URI environment variable is not set.');
} else {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log(`Connected to MongoDB (${mongoose.connection.name})`);
        })
        .catch((err) => console.error('MongoDB connection error:', err));
}

if (require.main === module) {
    const server = app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`);
    });

    // Recommended by Render to prevent 502s with the load balancer keep-alive timeout
    server.keepAliveTimeout = 120000;
    server.headersTimeout = 120000;
}

module.exports = app;
