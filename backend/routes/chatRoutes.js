const express = require("express");
const {
    addMember,
    createChat,
    getChat,
    getChats,
    removeMember
} = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getChats)
    .post(createChat);

router.get("/:id", getChat);
router.post("/:id/members", addMember);
router.delete("/:id/members/:userId", removeMember);

module.exports = router;
