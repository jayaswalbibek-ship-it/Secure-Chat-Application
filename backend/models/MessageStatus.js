const mongoose = require("mongoose");

const messageStatusSchema = new mongoose.Schema(
    {
        message: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
            required: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["sent", "delivered", "read"],
            default: "sent"
        }
    },
    {
        timestamps: true
    }
);

messageStatusSchema.index({ message: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("MessageStatus", messageStatusSchema);
