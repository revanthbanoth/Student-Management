const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const isProduction = () => process.env.NODE_ENV === 'production';

const getAccessSecret = () => {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) throw new Error('JWT_ACCESS_SECRET is not configured');
    return secret;
};

const getRefreshSecret = () => {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) throw new Error('JWT_REFRESH_SECRET is not configured');
    return secret;
};

const signAccessToken = (payload) =>
    jwt.sign(payload, getAccessSecret(), { expiresIn: '15m' });

const signRefreshToken = (payload) =>
    jwt.sign(payload, getRefreshSecret(), { expiresIn: '7d' });

const verifyAccessToken = (token) => jwt.verify(token, getAccessSecret());

const verifyRefreshToken = (token) => jwt.verify(token, getRefreshSecret());

const generateCsrfToken = () => crypto.randomBytes(24).toString('hex');

const baseCookieOptions = () => ({
    secure: isProduction(),
    sameSite: isProduction() ? 'none' : 'lax',
    path: '/'
});

const setAuthCookies = (res, user) => {
    const payload = { id: String(user.id), role: user.role, username: user.username };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    const csrfToken = generateCsrfToken();

    const base = baseCookieOptions();

    res.cookie('accessToken', accessToken, {
        ...base,
        httpOnly: true,
        maxAge: 15 * 60 * 1000
    });

    res.cookie('refreshToken', refreshToken, {
        ...base,
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    // Readable by frontend JS so Axios can echo it back in X-CSRF-Token
    res.cookie('csrfToken', csrfToken, {
        ...base,
        httpOnly: false,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return { accessToken, refreshToken, csrfToken };
};

const clearAuthCookies = (res) => {
    const base = baseCookieOptions();
    res.clearCookie('accessToken', { ...base, httpOnly: true });
    res.clearCookie('refreshToken', { ...base, httpOnly: true });
    res.clearCookie('csrfToken', { ...base, httpOnly: false });
};

module.exports = {
    signAccessToken,
    signRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    setAuthCookies,
    clearAuthCookies,
    baseCookieOptions
};
