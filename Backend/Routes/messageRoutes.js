// routes/messageRoutes.js
const express = require("express");
const router = express.Router();
const messageController = require("../Controllers/messageController");
const authMiddleware = require("../middleware/authMiddleware");
const uploadMiddleware = require("../middleware/uploadMiddleware");

// استخراج الدوال المطلوبة
const { handleChatImage, handleChatVideo, handleChatAudio, handleChatFile } = uploadMiddleware;

// =====================================
// 💬 الرسائل الفردية
// =====================================
router.get("/conversation/:userId", authMiddleware, messageController.getConversation);
router.post("/send", authMiddleware, messageController.sendMessage);
router.get("/recent", authMiddleware, messageController.getRecentConversations);
router.get("/unread", authMiddleware, messageController.getUnreadCount);
router.put("/read/:senderId", authMiddleware, messageController.markAsRead);

// 📸 إرسال صورة
router.post(
  "/send-image/:receiverId", 
  authMiddleware, 
  handleChatImage, 
  messageController.sendImage
);

// 😊 إرسال إيموجي
router.post("/send-emoji", authMiddleware, messageController.sendEmoji);

// 🎬 إرسال فيديو
router.post(
  "/send-video/:receiverId", 
  authMiddleware, 
  handleChatVideo,
  messageController.sendVideo
);

// 🎵 إرسال رسالة صوتية
router.post(
  "/send-audio/:receiverId", 
  authMiddleware, 
  handleChatAudio,
  messageController.sendAudio
);

// 📁 إرسال ملف
router.post(
  "/send-file/:receiverId", 
  authMiddleware, 
  handleChatFile,
  messageController.sendFile
);

// 🗑️ حذف رسالة
router.delete("/:messageId", authMiddleware, messageController.deleteMessage);

// ✏️ تعديل رسالة
router.put("/:messageId", authMiddleware, messageController.editMessage);

module.exports = router;