const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const userRoutes = require("./routes/userRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

const allowedOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
    : "*";

// In development allow all origins so ngrok / LAN access works without
// having to update CLIENT_ORIGIN every time the ngrok URL changes.
const corsOrigin = process.env.NODE_ENV === "production"
    ? allowedOrigins
    : true;   // true = reflect the request Origin header (same as "*" but works with credentials)

// Keep REST CORS configuration explicit for Postman and frontend clients.
app.use(cors({
    origin: corsOrigin,
    credentials: true
}));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, process.env.UPLOAD_DIR || "uploads")));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Secure Chat API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/uploads", uploadRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
