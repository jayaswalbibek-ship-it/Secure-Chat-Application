const messageService = require("../services/messageService");
const { assertMember } = require("../services/chatService");

const registerChatSocket = (io, socket) => {
    socket.on("join_chat", async (chatId, callback) => {
        try {
            await assertMember(chatId, socket.user._id);
            socket.join(chatId);
            callback?.({ success: true });
        } catch (error) {
            callback?.({ success: false, message: error.message });
        }
    });

    socket.on("leave_chat", (chatId) => {
        socket.leave(chatId);
    });

    socket.on("typing", ({ chatId }) => {
        socket.to(chatId).emit("typing", {
            chatId,
            user: socket.user
        });
    });

    socket.on("stop_typing", ({ chatId }) => {
        socket.to(chatId).emit("stop_typing", {
            chatId,
            user: socket.user
        });
    });

    socket.on("send_message", async (payload, callback) => {
        try {
            const message = await messageService.sendMessage({
                chatId: payload.chatId,
                senderId: socket.user._id,
                content: payload.content,
                type: payload.type,
                fileUrl: payload.fileUrl
            });

            // Broadcast to everyone else in the room (not back to sender —
            // sender already gets the confirmed message via the ack callback).
            socket.to(payload.chatId).emit("new_message", message);
            callback?.({ success: true, message });
        } catch (error) {
            callback?.({ success: false, message: error.message });
        }
    });

    socket.on("message_read", async ({ messageId }, callback) => {
        try {
            const message = await messageService.markMessageRead({
                messageId,
                userId: socket.user._id
            });

            io.to(message.chat.toString()).emit("message_read", message);
            callback?.({ success: true, message });
        } catch (error) {
            callback?.({ success: false, message: error.message });
        }
    });
};

module.exports = registerChatSocket;
