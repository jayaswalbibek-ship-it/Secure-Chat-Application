const { Server } = require("socket.io");

const getAllowedOrigins = () => {
    // In development allow all origins so ngrok tunnels and LAN access
    // work without touching config every time the ngrok URL rotates.
    if (process.env.NODE_ENV !== "production") return true;

    const origins = process.env.CLIENT_ORIGIN || "*";
    return origins === "*" ? "*" : origins.split(",").map((origin) => origin.trim());
};

// Centralizes Socket.IO options so REST and socket CORS stay aligned.
const createSocketServer = (httpServer) => {
    return new Server(httpServer, {
        cors: {
            origin: getAllowedOrigins(),
            credentials: true
        }
    });
};

module.exports = createSocketServer;
