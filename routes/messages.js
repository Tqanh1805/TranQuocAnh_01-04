const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messages");
const { CheckLogin } = require("../utils/authHandler");
const multer = require("multer");
const path = require("path");

// Generic storage setting
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const filename = Date.now() + "-" + Math.round(Math.random() * 1000000) + ext;
    cb(null, filename);
  },
});

const upload = multer({ storage: storage });

// GET /messages - Lấy tin nhắn cuối cùng của mỗi user đã chat với user hiện tại
router.get("/", CheckLogin, messageController.getLastMessages);

// GET /messages/:userId - Lấy toàn bộ tin nhắn giữa user hiện tại và userId
router.get("/:userId", CheckLogin, messageController.getMessagesWithUser);

// POST /messages/:userId - Gửi tin nhắn
router.post("/:userId", CheckLogin, upload.single("file"), messageController.sendMessage);

module.exports = router;
