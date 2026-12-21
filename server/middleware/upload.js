const multer = require('multer');

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
]);

const ALLOWED_SPREADSHEET_EXT = /\.(csv|xlsx|xls)$/i;

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            const err = new Error('Only JPEG, PNG, WebP images and PDF files are allowed.');
            err.statusCode = 400;
            return cb(err);
        }
        return cb(null, true);
    }
});

const spreadsheetUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (req, file, cb) => {
        if (!ALLOWED_SPREADSHEET_EXT.test(file.originalname || '')) {
            const err = new Error('Only CSV, XLS, and XLSX files are allowed.');
            err.statusCode = 400;
            return cb(err);
        }
        return cb(null, true);
    }
});

module.exports = { upload, spreadsheetUpload };
