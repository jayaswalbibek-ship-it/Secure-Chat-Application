const messageService = require("../services/messageService");
const { asyncHandler } = require("../utils/helpers");
const { isValidObjectId } = require("../utils/validators");

const createMessage = asyncHandler(async (req, res) => {
    const { chatId, content, type, fileUrl } = req.body;

    if (!isValidObjectId(chatId)) {
        return res.status(400).json({ success: false, message: "Valid chatId is required" });
    }

    const message = await messageService.sendMessage({
        chatId,
        senderId: req.user._id,
        content,
        type,
        fileUrl
    });

    res.status(201).json({ success: true, message });
});

const getMessages = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.chatId)) {
        return res.status(400).json({ success: false, message: "Invalid chat id" });
    }

    const messages = await messageService.getMessages({
        chatId: req.params.chatId,
        userId: req.user._id,
        limit: req.query.limit,
        page: req.query.page
    });

    res.json({ success: true, messages: messages.reverse() });
});

const markRead = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.messageId)) {
        return res.status(400).json({ success: false, message: "Invalid message id" });
    }

    const message = await messageService.markMessageRead({
        messageId: req.params.messageId,
        userId: req.user._id
    });

    res.json({ success: true, message });
});

module.exports = {
    createMessage,
    getMessages,
    markRead
};
