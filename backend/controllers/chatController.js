const ChatMember = require("../models/ChatMember");
const chatService = require("../services/chatService");
const { asyncHandler } = require("../utils/helpers");
const { isValidObjectId } = require("../utils/validators");

const createChat = asyncHandler(async (req, res) => {
    const { memberIds = [], name = "", isGroup = false } = req.body;

    if (!Array.isArray(memberIds) || memberIds.length === 0) {
        return res.status(400).json({ success: false, message: "memberIds must be a non-empty array" });
    }

    if (isGroup && !name.trim()) {
        return res.status(400).json({ success: false, message: "Group chat name is required" });
    }

    const invalidId = memberIds.find((id) => !isValidObjectId(id));
    if (invalidId) {
        return res.status(400).json({ success: false, message: "memberIds contains an invalid id" });
    }

    const data = await chatService.createChat({
        creatorId: req.user._id,
        memberIds,
        name,
        isGroup
    });

    res.status(201).json({ success: true, ...data });
});

const getChats = asyncHandler(async (req, res) => {
    const chats = await chatService.getUserChats(req.user._id);

    res.json({ success: true, chats });
});

const getChat = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        return res.status(400).json({ success: false, message: "Invalid chat id" });
    }

    const data = await chatService.getChatById(req.params.id, req.user._id);

    if (!data.chat) {
        return res.status(404).json({ success: false, message: "Chat not found" });
    }

    res.json({ success: true, ...data });
});

const addMember = asyncHandler(async (req, res) => {
    const { userId } = req.body;

    if (!isValidObjectId(req.params.id) || !isValidObjectId(userId)) {
        return res.status(400).json({ success: false, message: "Invalid chat or user id" });
    }

    const requester = await ChatMember.findOne({ chat: req.params.id, user: req.user._id });
    if (!requester || requester.role !== "admin") {
        return res.status(403).json({ success: false, message: "Only chat admins can add members" });
    }

    await ChatMember.updateOne(
        { chat: req.params.id, user: userId },
        { $setOnInsert: { role: "member" } },
        { upsert: true }
    );

    const data = await chatService.getChatById(req.params.id, req.user._id);
    res.json({ success: true, ...data });
});

const removeMember = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id) || !isValidObjectId(req.params.userId)) {
        return res.status(400).json({ success: false, message: "Invalid chat or user id" });
    }

    const requester = await ChatMember.findOne({ chat: req.params.id, user: req.user._id });
    if (!requester || requester.role !== "admin") {
        return res.status(403).json({ success: false, message: "Only chat admins can remove members" });
    }

    await ChatMember.deleteOne({ chat: req.params.id, user: req.params.userId });

    const data = await chatService.getChatById(req.params.id, req.user._id);
    res.json({ success: true, ...data });
});

module.exports = {
    createChat,
    getChats,
    getChat,
    addMember,
    removeMember
};
