const mongoose = require("mongoose");

const chatMemberSchema = new mongoose.Schema(
    {
        chat: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Chat",
            required: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        role: {
            type: String,
            enum: ["admin", "member"],
            default: "member"
        }
    },
    {
        timestamps: true
    }
);

chatMemberSchema.index({ chat: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("ChatMember", chatMemberSchema);
