const validateRequired = (...fields) => {
    return (req, res, next) => {
        const missing = fields.filter((field) => !req.body[field]);

        if (missing.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Missing required field(s): ${missing.join(", ")}`
            });
        }

        next();
    };
};

module.exports = {
    validateRequired
};
