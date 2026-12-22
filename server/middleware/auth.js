const { verifyAccessToken } = require('../utils/tokens');

const requireAuth = (req, res, next) => {
    const authHeader = req.get('Authorization') || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const token = bearerToken || req.cookies?.accessToken;

    if (!token) {
        return res.status(401).json({ message: 'Authentication required.' });
    }
    try {
        const decoded = verifyAccessToken(token);
        req.user = {
            id: decoded.id,
            role: decoded.role,
            username: decoded.username
        };
        return next();
    } catch {
        return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
    }
};

const requireRole = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'You do not have permission to perform this action.' });
    }
    return next();
};

module.exports = {
    requireAuth,
    requireRole
};
