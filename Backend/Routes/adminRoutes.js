// Routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminController = require("../Controllers/adminController");

// التحقق من أن المستخدم أدمن
const adminMiddleware = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "غير مصرح بالدخول - تحتاج صلاحيات أدمن"
    });
  }
  next();
};

// =====================================
// 📚 Routes الأدمن
// =====================================
router.get("/stats", authMiddleware, adminMiddleware, adminController.getStats);
router.get("/users", authMiddleware, adminMiddleware, adminController.getUsers);
router.patch("/users/:userId/role", authMiddleware, adminMiddleware, adminController.updateUserRole);
router.patch("/users/:userId/status", authMiddleware, adminMiddleware, adminController.updateUserStatus);
router.delete("/users/:userId", authMiddleware, adminMiddleware, adminController.deleteUser);
router.get("/posts", authMiddleware, adminMiddleware, adminController.getPosts);
router.delete("/posts/:postId", authMiddleware, adminMiddleware, adminController.deletePost);

module.exports = router;