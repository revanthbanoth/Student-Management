const crypto = require('crypto');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const EXEMPT_PATHS = new Set(['/auth/login', '/auth/refresh', '/auth/logout']);

const safeEqual = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

const csrfProtection = (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || EXEMPT_PATHS.has(req.path)) {
        return next();
    }

    // Explicit Authorization Bearer headers are never auto-sent cross-site by browsers
    const authHeader = req.get('Authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
        return next();
    }

    // Only enforce CSRF when request relies on auth cookies
    if (!req.cookies?.accessToken && !req.cookies?.refreshToken) {
        return next();
    }

    const cookieToken = req.cookies?.csrfToken;
    const headerToken = req.get('X-CSRF-Token');

    if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
        return res.status(403).json({ message: 'Invalid or missing CSRF token.' });
    }

    return next();
};

module.exports = { csrfProtection };
