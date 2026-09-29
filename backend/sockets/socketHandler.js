const User = require("../models/User");
const { verifyToken } = require("../utils/jwt");
const registerChatSocket = require("./chatSocket");
const registerUserSocket = require("./userSocket");

const registerSocketHandlers = (io) => {
    // Authenticate sockets with the same JWT used by protected REST routes.
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Socket authentication token missing"));
            }

            const decoded = verifyToken(token);
            const user = await User.findById(decoded.id).select("-password");

            if (!user) {
                return next(new Error("Socket user not found"));
            }

            socket.user = user;
            next();
        } catch (error) {
            next(new Error("Socket authentication failed"));
        }
    });

    io.on("connection", async (socket) => {
        await User.findByIdAndUpdate(socket.user._id, {
            status: "online",
            lastSeen: null
        });

        socket.join(socket.user._id.toString());

        registerUserSocket(io, socket);
        registerChatSocket(io, socket);
    });
};

module.exports = registerSocketHandlers;
