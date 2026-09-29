const express = require("express");
const { getUserById, getUsers, updateProfile } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getUsers);
router.get("/:id", getUserById);
router.put("/me/profile", updateProfile);

module.exports = router;
