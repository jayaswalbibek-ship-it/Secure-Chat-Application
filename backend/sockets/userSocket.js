const User = require("../models/User");

const registerUserSocket = (io, socket) => {
    socket.broadcast.emit("user_online", {
        userId: socket.user._id
    });

    socket.on("disconnect", async () => {
        await User.findByIdAndUpdate(socket.user._id, {
            status: "offline",
            lastSeen: new Date()
        });

        socket.broadcast.emit("user_offline", {
            userId: socket.user._id,
            lastSeen: new Date()
        });
    });
};

module.exports = registerUserSocket;
