const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { setAuthCookies, clearAuthCookies, verifyRefreshToken } = require('../utils/tokens');
const { sendEmail } = require('../utils/email');
const { activeFilter } = require('../services/accessService');
const { logAudit } = require('../services/auditService');

const getModelForRole = (role) => {
    if (role === 'admin') return Admin;
    if (role === 'teacher') return Teacher;
    if (role === 'student') return Student;
    return null;
};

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
            username: account.username,
            mustChangePassword: Boolean(account.mustChangePassword)
        };

        const { accessToken, refreshToken, csrfToken } = setAuthCookies(res, user);
        await logAudit({ user }, { action: 'LOGIN', entityType: role, entityId: user.id });

        return res.status(200).json({
            login: true,
            id: user.id,
            role: user.role,
            username: user.username,
            mustChangePassword: user.mustChangePassword,
            accessToken,
            refreshToken,
            csrfToken
        });
    } catch (err) {
        return next(err);
    }
};

const refresh = (req, res) => {
    // Prefer the explicit per-tab refreshToken from body over shared browser cookies
    const token = req.body?.refreshToken || req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token missing.' });
    try {
        const decoded = verifyRefreshToken(token);
        const user = { id: decoded.id, role: decoded.role, username: decoded.username };
        const { accessToken, refreshToken, csrfToken } = setAuthCookies(res, user);
        return res.status(200).json({ refreshed: true, user, accessToken, refreshToken, csrfToken });
    } catch {
        clearAuthCookies(res);
        return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
};

const me = async (req, res, next) => {
    try {
        const Model = getModelForRole(req.user.role);
        const doc = Model ? await Model.findById(req.user.id).select('mustChangePassword') : null;
        return res.status(200).json({
            user: { ...req.user, mustChangePassword: Boolean(doc?.mustChangePassword) },
            csrfToken: req.cookies?.csrfToken || null
        });
    } catch (err) {
        return next(err);
    }
};

const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const Model = getModelForRole(req.user.role);
        const account = await Model.findById(req.user.id).select('+password');
        if (!account) return res.status(404).json({ message: 'Account not found.' });

        const ok = await bcrypt.compare(currentPassword, account.password);
        if (!ok) return res.status(400).json({ message: 'Current password is incorrect.' });

        account.password = await bcrypt.hash(newPassword, 12);
        account.mustChangePassword = false;
        await account.save();

        await logAudit(req, { action: 'CHANGE_PASSWORD', entityType: req.user.role, entityId: req.user.id });
        return res.json({ changed: true, message: 'Password updated successfully.' });
    } catch (err) {
        return next(err);
    }
};

const forgotPassword = async (req, res, next) => {
    try {
        const { identifier, role } = req.body;
        const Model = getModelForRole(role);
        const filter = role === 'student'
            ? activeFilter({ $or: [{ username: identifier }, { roll: identifier }, { email: identifier }] })
            : role === 'teacher'
                ? activeFilter({ $or: [{ username: identifier }, { email: identifier }] })
                : { $or: [{ username: identifier }, { email: identifier }] };

        const account = await Model.findOne(filter);
        // Always return generic success message to avoid leaking which accounts exist
        const genericResponse = {
            sent: true,
            message: 'If a matching account with an email exists, a password reset link has been sent.'
        };
        if (!account || !account.email) return res.json(genericResponse);

        const rawToken = crypto.randomBytes(24).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

        account.resetPasswordTokenHash = tokenHash;
        account.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        await account.save();

        const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
        const resetUrl = `${clientUrl}/reset-password?role=${role}&token=${rawToken}`;

        await sendEmail({
            to: account.email,
            subject: 'Password Reset Request — Campus Nexus',
            text: `Reset your password (valid for 30 minutes): ${resetUrl}`
        });

        await logAudit({ user: { id: String(account._id), role, username: account.username } }, {
            action: 'FORGOT_PASSWORD_REQUEST',
            entityType: role,
            entityId: account._id
        });

        return res.json(genericResponse);
    } catch (err) {
        return next(err);
    }
};

const resetPasswordWithToken = async (req, res, next) => {
    try {
        const { token, role, newPassword } = req.body;
        const Model = getModelForRole(role);
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

        const account = await Model.findOne({
            resetPasswordTokenHash: tokenHash,
            resetPasswordExpires: { $gt: new Date() }
        }).select('+resetPasswordTokenHash +resetPasswordExpires');

        if (!account) {
            return res.status(400).json({ message: 'Reset token is invalid or has expired.' });
        }

        account.password = await bcrypt.hash(newPassword, 12);
        account.mustChangePassword = false;
        account.resetPasswordTokenHash = null;
        account.resetPasswordExpires = null;
        await account.save();

        await logAudit({ user: { id: String(account._id), role, username: account.username } }, {
            action: 'RESET_PASSWORD_EMAIL',
            entityType: role,
            entityId: account._id
        });

        return res.json({ reset: true, message: 'Password reset successfully. You can now log in.' });
    } catch (err) {
        return next(err);
    }
};

const logout = (req, res) => {
    clearAuthCookies(res);
    return res.status(200).json({ loggedOut: true });
};

module.exports = { login, refresh, me, changePassword, forgotPassword, resetPasswordWithToken, logout };
