const multer = require('multer');

const notFoundHandler = (req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';

    if (err instanceof multer.MulterError) {
        statusCode = 400;
        if (err.code === 'LIMIT_FILE_SIZE') {
            message = 'File is too large. Maximum allowed size is 5 MB.';
        }
    } else if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0] || 'record';
        message = `A record with this ${field} already exists.`;
    } else if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid ID format.';
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors || {}).map((e) => e.message).join(', ');
    }

    if (statusCode >= 500) {
        console.error('[Error]', err);
        if (process.env.NODE_ENV === 'production') {
            message = 'Internal server error';
        }
    }

    res.status(statusCode).json({ message });
};

module.exports = { notFoundHandler, errorHandler };
