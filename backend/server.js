const dotenv = require("dotenv");
const http = require("http");

dotenv.config();

const app = require("./app");
const connectDB = require("./config/db");
const createSocketServer = require("./config/socket");
const registerSocketHandlers = require("./sockets/socketHandler");

const PORT = process.env.PORT || 5000;
const httpServer = http.createServer(app);
const io = createSocketServer(httpServer);

registerSocketHandlers(io);

// Start only after MongoDB is reachable so requests do not use a dead DB.
connectDB().then(() => {
    httpServer.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
