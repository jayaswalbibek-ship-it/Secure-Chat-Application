const Chat = require("../models/Chat");
const Message = require("../models/Message");
const { assertMember } = require("./chatService");

const sendMessage = async ({ chatId, senderId, content, type = "text", fileUrl = "" }) => {
    await assertMember(chatId, senderId);

    if (!content && !fileUrl) {
        const error = new Error("Message content or fileUrl is required");
        error.statusCode = 400;
        throw error;
    }

    // Use populate directly on the create result to avoid a second round-trip
    const message = await Message.create({
        chat: chatId,
        sender: senderId,
        content,
        type,
        fileUrl,
        readBy: [senderId]
    });

    // Run lastMessage update, updatedAt bump, and sender populate in parallel
    const [populated] = await Promise.all([
        message.populate("sender", "username email profilePic"),
        Chat.findByIdAndUpdate(chatId, { 
            lastMessage: message._id,
            updatedAt: new Date()  // Explicitly bump updatedAt so chat moves to top
        })
    ]);

    return populated;
};

const getMessages = async ({ chatId, userId, limit = 50, page = 1 }) => {
    await assertMember(chatId, userId);

    const safeLimit = Math.min(Number(limit) || 50, 100);
    const safePage = Math.max(Number(page) || 1, 1);

    return Message.find({ chat: chatId })
        .populate("sender", "username email profilePic")
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit);
};

const markMessageRead = async ({ messageId, userId }) => {
    const message = await Message.findById(messageId);

    if (!message) {
        const error = new Error("Message not found");
        error.statusCode = 404;
        throw error;
    }

    await assertMember(message.chat, userId);

    return Message.findByIdAndUpdate(
        messageId,
        { $addToSet: { readBy: userId } },
        { new: true }
    ).populate("sender", "username email profilePic");
};

module.exports = {
    sendMessage,
    getMessages,
    markMessageRead
};
