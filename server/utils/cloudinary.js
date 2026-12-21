const cloudinary = require('cloudinary').v2;

const isCloudinaryConfigured = () =>
    Boolean(
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    );

const configureCloudinary = () => {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true
    });
    return cloudinary;
};

const uploadBufferToCloudinary = (buffer, { mimetype, originalname }) => {
    if (!isCloudinaryConfigured()) {
        const err = new Error('File uploads are not configured. Set CLOUDINARY_* environment variables.');
        err.statusCode = 503;
        throw err;
    }

    configureCloudinary();
    const isPdf = mimetype === 'application/pdf';
    const resourceType = isPdf ? 'raw' : 'image';

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'student-management/notifications',
                resource_type: resourceType,
                type: 'authenticated',
                use_filename: false,
                unique_filename: true,
                format: isPdf ? 'pdf' : undefined
            },
            (error, result) => {
                if (error) return reject(error);
                resolve({
                    publicId: result.public_id,
                    resourceType,
                    url: result.secure_url,
                    attachmentType: isPdf ? 'pdf' : 'image',
                    originalname
                });
            }
        );
        stream.end(buffer);
    });
};

const getSignedAttachmentUrl = (publicId, resourceType = 'image') => {
    if (!isCloudinaryConfigured()) {
        const err = new Error('Cloudinary is not configured.');
        err.statusCode = 503;
        throw err;
    }
    configureCloudinary();
    return cloudinary.url(publicId, {
        resource_type: resourceType,
        type: 'authenticated',
        sign_url: true,
        secure: true
    });
};

module.exports = {
    isCloudinaryConfigured,
    uploadBufferToCloudinary,
    getSignedAttachmentUrl
};
