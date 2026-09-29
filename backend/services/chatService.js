const Chat = require("../models/Chat");
const ChatMember = require("../models/ChatMember");

const assertMember = async (chatId, userId) => {
    const member = await ChatMember.findOne({ chat: chatId, user: userId });

    if (!member) {
        const error = new Error("You are not a member of this chat");
        error.statusCode = 403;
        throw error;
    }

    return member;
};

const createChat = async ({ creatorId, memberIds, name, isGroup }) => {
    const uniqueMemberIds = [...new Set([creatorId.toString(), ...memberIds.map(String)])];

    if (!isGroup && uniqueMemberIds.length !== 2) {
        const error = new Error("Direct chats must contain exactly two users");
        error.statusCode = 400;
        throw error;
    }

    const chat = await Chat.create({
        name: isGroup ? name : "",
        isGroup: Boolean(isGroup),
        createdBy: creatorId
    });

    await ChatMember.insertMany(uniqueMemberIds.map((userId) => ({
        chat: chat._id,
        user: userId,
        role: userId === creatorId.toString() ? "admin" : "member"
    })));

    return getChatById(chat._id, creatorId);
};

const getChatById = async (chatId, userId) => {
    await assertMember(chatId, userId);

    const chat = await Chat.findById(chatId)
        .populate("createdBy", "username email profilePic status lastSeen")
        .populate({
            path: "lastMessage",
            populate: { path: "sender", select: "username email profilePic" }
        });

    const members = await ChatMember.find({ chat: chatId })
        .populate("user", "username email profilePic status lastSeen")
        .sort({ createdAt: 1 });

    return { chat, members };
};

const getUserChats = async (userId) => {
    const memberships = await ChatMember.find({ user: userId }).select("chat");
    const chatIds = memberships.map((member) => member.chat);

    const chats = await Chat.find({ _id: { $in: chatIds } })
        .populate("createdBy", "username email profilePic status lastSeen")
        .populate({
            path: "lastMessage",
            populate: { path: "sender", select: "username email profilePic" }
        })
        .sort({ updatedAt: -1 });

    // Attach populated members (as plain user objects) to each chat
    // so the frontend getChatName / getChatAvatar helpers work correctly.
    const allMembers = await ChatMember.find({ chat: { $in: chatIds } })
        .populate("user", "username email profilePic status lastSeen");

    // Group members by chatId
    const membersByChatId = {};
    for (const m of allMembers) {
        const cid = m.chat.toString();
        if (!membersByChatId[cid]) membersByChatId[cid] = [];
        membersByChatId[cid].push(m.user);
    }

    // Attach as chat.members (plain user objects)
    return chats.map((chat) => {
        const chatObj = chat.toObject();
        chatObj.members = membersByChatId[chatObj._id.toString()] || [];
        return chatObj;
    });
};

module.exports = {
    assertMember,
    createChat,
    getChatById,
    getUserChats
};
