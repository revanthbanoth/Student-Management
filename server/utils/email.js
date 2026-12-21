const nodemailer = require('nodemailer');

const isEmailConfigured = () =>
    Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const sendEmail = async ({ to, subject, text, html }) => {
    if (!isEmailConfigured()) {
        console.log(`[Email skipped - SMTP not configured] To: ${to} | Subject: ${subject}`);
        return { sent: false, reason: 'SMTP not configured' };
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        html
    });
    return { sent: true };
};

module.exports = { isEmailConfigured, sendEmail };
