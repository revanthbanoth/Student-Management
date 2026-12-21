const validateBody = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const message = result.error.issues
            .map((issue) => `${issue.path.join('.') || 'field'}: ${issue.message}`)
            .join(', ');
        return res.status(400).json({ message: `Validation error: ${message}` });
    }
    req.body = result.data;
    return next();
};

module.exports = { validateBody };
