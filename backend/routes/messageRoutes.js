const express = require("express");
const { createMessage, getMessages, markRead } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", createMessage);
router.get("/:chatId", getMessages);
router.patch("/:messageId/read", markRead);

module.exports = router;
