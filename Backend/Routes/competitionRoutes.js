// Routes/competitionRoutes.js
const express = require("express");
const router = express.Router();
const competitionController = require("../Controllers/competitionController");
const authMiddleware = require("../middleware/authMiddleware");

// =====================================
// 📚 Routes المسابقات
// =====================================

// ✅ Routes عامة (لا تحتاج تسجيل دخول)
router.get("/", competitionController.getAllCompetitions);
router.get("/:id", competitionController.getCompetitionById);
router.get("/:id/leaderboard", competitionController.getCompetitionLeaderboard);
router.get("/leaderboard/global", competitionController.getGlobalLeaderboard);
// routes/competitionRoutes.js

// 👥 ترتيب الأصدقاء في مسابقة محددة (جديد)
router.get("/:competitionId/friends-leaderboard", authMiddleware, competitionController.getFriendsLeaderboard);

// ✅ Routes محتاجة تسجيل دخول
router.post("/:id/start", authMiddleware, competitionController.startCompetition);
router.post("/answer/:sessionId", authMiddleware, competitionController.submitAnswer);
router.post("/save-result", authMiddleware, competitionController.saveResult);
router.post("/:id/finish", authMiddleware, competitionController.finishCompetition);
router.get("/user/results", authMiddleware, competitionController.getUserResults);

module.exports = router;