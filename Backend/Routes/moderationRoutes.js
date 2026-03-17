// Routes/moderationRoutes.js
const express = require("express");
const router = express.Router();
const moderationController = require("../Controllers/moderationController");
const authMiddleware = require("../middleware/authMiddleware");

// =====================================
// 📚 Routes الرقابة
// =====================================

// ✅ قائمة المنشورات للمراجعة
router.get("/queue", authMiddleware, moderationController.getQueue);

// ✅ مراجعة منشور
router.post("/review/:postId", authMiddleware, moderationController.reviewPost);

// ✅ إحصائيات الرقابة (للمشرف فقط)
router.get("/stats", authMiddleware, moderationController.getStats);

// ✅ تفاصيل مخالفة معينة
router.get("/violation/:violationId", authMiddleware, moderationController.getViolationDetails);

// ✅ تاريخ مخالفات مستخدم
router.get("/user/:userId", authMiddleware, moderationController.getUserViolations);

module.exports = router;