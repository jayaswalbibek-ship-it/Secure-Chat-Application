const User = require("../models/User");
const { asyncHandler } = require("../utils/helpers");
const { isValidObjectId } = require("../utils/validators");

const getUsers = asyncHandler(async (req, res) => {
    const search = req.query.search
        ? {
            $or: [
                { username: { $regex: req.query.search, $options: "i" } },
                { email: { $regex: req.query.search, $options: "i" } }
            ]
        }
        : {};

    const users = await User.find({
        ...search,
        _id: { $ne: req.user._id }
    }).select("-password");

    res.json({ success: true, users });
});

const getUserById = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid user id" });
    }

    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user });
});

const updateProfile = asyncHandler(async (req, res) => {
    const allowed = ["username", "bio", "profilePic"];
    const updates = {};

    allowed.forEach((field) => {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true
    }).select("-password");

    res.json({ success: true, user });
});

module.exports = {
    getUsers,
    getUserById,
    updateProfile
};
