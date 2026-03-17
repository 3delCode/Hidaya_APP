// Routes/userRoutes.js
const express = require("express");
const router = express.Router();
const userController = require("../Controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const {
  handleProfilePhoto,
  handleBannerUpload,
} = require("../middleware/uploadMiddleware");

// =====================================
// 📚 Routes المستخدمين
// =====================================

// ✅ الملف الشخصي
router.get("/profile", authMiddleware, userController.getProfile);
router.put("/profile", authMiddleware, userController.updateProfile);

// ✅ الصورة الشخصية
router.post("/profile/photo", authMiddleware, handleProfilePhoto, userController.updatePhoto);
router.delete("/profile/photo", authMiddleware, userController.deletePhoto);

// ✅ البانر
router.post("/profile/banner", authMiddleware, handleBannerUpload, userController.updateBanner);
router.delete("/profile/banner", authMiddleware, userController.deleteBanner);

// ✅ كلمة المرور
router.post("/change-password", authMiddleware, userController.changePassword);

// ✅ منشورات المستخدم
router.get("/:userId/posts", authMiddleware, userController.getUserPosts);

// ✅ ملف مستخدم معين
router.get("/:userId/profile", authMiddleware, userController.getUserProfile);

// ✅ إحصائيات المستخدم
router.get("/:userId/stats", authMiddleware, userController.getUserStats);

module.exports = router;