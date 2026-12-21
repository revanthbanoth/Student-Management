const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');

const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { validateBody } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { setAuthCookies, clearAuthCookies, verifyRefreshToken } = require('../utils/tokens');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts. Please try again after 15 minutes.' }
});

const loginSchema = z.object({
    username: z.string().trim().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
    role: z.enum(['admin', 'teacher', 'student'])
});

// Login Route
router.post('/login', loginLimiter, validateBody(loginSchema), async (req, res, next) => {
    try {
        const { username, password, role } = req.body;
        let account = null;

        if (role === 'admin') {
            account = await Admin.findOne({ username }).select('+password');
        } else if (role === 'student') {
            account = await Student.findOne({
                $or: [{ username }, { roll: username }]
            }).select('+password');
        } else if (role === 'teacher') {
            account = await Teacher.findOne({ username }).select('+password');
        }

        if (!account) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const passwordMatch = await bcrypt.compare(password, account.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const user = {
            id: String(account._id),
            role,
            username: account.username
        };

        const { csrfToken } = setAuthCookies(res, user);

        return res.status(200).json({
            login: true,
            id: user.id,
            role: user.role,
            username: user.username,
            csrfToken
        });
    } catch (err) {
        return next(err);
    }
});

// Refresh Access Token using HTTP-only refresh cookie
router.post('/refresh', (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) {
        return res.status(401).json({ message: 'Refresh token missing.' });
    }
    try {
        const decoded = verifyRefreshToken(token);
        const user = {
            id: decoded.id,
            role: decoded.role,
            username: decoded.username
        };
        const { csrfToken } = setAuthCookies(res, user);
        return res.status(200).json({ refreshed: true, user, csrfToken });
    } catch {
        clearAuthCookies(res);
        return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
});

// Current authenticated user
router.get('/me', requireAuth, (req, res) => {
    return res.status(200).json({
        user: req.user,
        csrfToken: req.cookies?.csrfToken || null
    });
});

// Logout
router.post('/logout', (req, res) => {
    clearAuthCookies(res);
    return res.status(200).json({ loggedOut: true });
});

module.exports = router;
