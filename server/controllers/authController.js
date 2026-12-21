const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { setAuthCookies, clearAuthCookies, verifyRefreshToken } = require('../utils/tokens');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const login = async (req, res, next) => {
    try {
        const { username, password, role } = req.body;
        let account = null;

        if (role === 'admin') {
            account = await Admin.findOne({ username }).select('+password');
        } else if (role === 'student') {
            account = await Student.findOne(activeFilter({
                $or: [{ username }, { roll: username }]
            })).select('+password');
        } else if (role === 'teacher') {
            account = await Teacher.findOne(activeFilter({ username })).select('+password');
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
        await logAudit({ user }, { action: 'LOGIN', entityType: role, entityId: user.id });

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
};

const refresh = (req, res) => {
    const token = req.cookies?.refreshToken;
    if (!token) {
        return res.status(401).json({ message: 'Refresh token missing.' });
    }
    try {
        const decoded = verifyRefreshToken(token);
        const user = { id: decoded.id, role: decoded.role, username: decoded.username };
        const { csrfToken } = setAuthCookies(res, user);
        return res.status(200).json({ refreshed: true, user, csrfToken });
    } catch {
        clearAuthCookies(res);
        return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
};

const me = (req, res) => {
    return res.status(200).json({
        user: req.user,
        csrfToken: req.cookies?.csrfToken || null
    });
};

const logout = (req, res) => {
    clearAuthCookies(res);
    return res.status(200).json({ loggedOut: true });
};

module.exports = { login, refresh, me, logout };
