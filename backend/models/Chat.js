const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            default: ""
        },
        isGroup: {
            type: Boolean,
            default: false
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        lastMessage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Message",
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Chat", chatSchema);
