// Routes/lessonRoutes.js
const express = require("express");
const router = express.Router();
const lessonController = require("../Controllers/lessonController");
const authMiddleware = require("../middleware/authMiddleware");

// =====================================
// 📚 Routes الدروس
// =====================================

// ✅ Routes عامة
router.get("/", lessonController.getAllLessons);
router.get("/categories", lessonController.getCategories);
router.get("/teachers", lessonController.getTeachers);
router.get("/:id", authMiddleware, lessonController.getLessonById);

// ✅ Routes تحتاج تسجيل دخول
router.post("/:id/like", authMiddleware, lessonController.toggleLike);
router.post("/:id/comment", authMiddleware, lessonController.addComment);
router.post("/:id/favorite", authMiddleware, lessonController.toggleFavorite);
router.post("/:id/progress", authMiddleware, lessonController.saveProgress);
router.get("/user/favorites", authMiddleware, lessonController.getFavorites);
router.get("/user/progress", authMiddleware, lessonController.getProgress);
router.get("/teacher/:teacherId", lessonController.getTeacherLessons);

module.exports = router;