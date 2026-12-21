const express = require('express');
const rateLimit = require('express-rate-limit');
const { validateBody } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { loginSchema } = require('../validators/schemas');
const authController = require('../controllers/authController');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts. Please try again after 15 minutes.' }
});

router.post('/login', loginLimiter, validateBody(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.get('/me', requireAuth, authController.me);
router.post('/logout', authController.logout);

module.exports = router;
