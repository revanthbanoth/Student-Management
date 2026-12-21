const express = require('express');
const rateLimit = require('express-rate-limit');
const { validateBody } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const {
    loginSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetWithTokenSchema
} = require('../validators/schemas');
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
router.post('/change-password', requireAuth, validateBody(changePasswordSchema), authController.changePassword);
router.post('/forgot-password', loginLimiter, validateBody(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', loginLimiter, validateBody(resetWithTokenSchema), authController.resetPasswordWithToken);
router.post('/logout', authController.logout);

module.exports = router;
