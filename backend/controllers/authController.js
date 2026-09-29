const authService = require("../services/authService");
const { asyncHandler } = require("../utils/helpers");
const { isEmail } = require("../utils/validators");

const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ success: false, message: "Username, email, and password are required" });
    }

    if (!isEmail(email)) {
        return res.status(400).json({ success: false, message: "A valid email is required" });
    }

    if (password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const data = await authService.register({ username, email, password });

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        ...data
    });
});

const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const data = await authService.login({ email, password });

    res.json({
        success: true,
        message: "Login successful",
        ...data
    });
});

const getMe = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});

module.exports = {
    registerUser,
    loginUser,
    getMe
};
