const User = require("../models/User");
const { comparePassword, hashPassword } = require("../utils/hash");
const { generateToken } = require("../utils/jwt");

const buildAuthResponse = (user) => ({
    user,
    token: generateToken({ id: user._id })
});

const register = async ({ username, email, password }) => {
    const normalizedEmail = String(email).toLowerCase().trim();
    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
        const error = new Error("User already exists");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.create({
        username,
        email: normalizedEmail,
        password: await hashPassword(password)
    });

    return buildAuthResponse(user);
};

const login = async ({ email, password }) => {
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });

    if (!user || !(await comparePassword(password, user.password))) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    return buildAuthResponse(user);
};

module.exports = {
    register,
    login
};
