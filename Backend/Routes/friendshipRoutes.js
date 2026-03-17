// Routes/friendshipRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const friendshipController = require("../Controllers/friendshipController");

// =====================================
// 📚 Routes الصداقات
// =====================================
router.post("/request/:userId", authMiddleware, friendshipController.sendRequest);
router.post("/accept/:userId", authMiddleware, friendshipController.acceptRequest);
router.post("/reject/:userId", authMiddleware, friendshipController.rejectRequest);
router.delete("/:userId", authMiddleware, friendshipController.removeFriendship);
router.get("/friends", authMiddleware, friendshipController.getFriends);
router.get("/requests", authMiddleware, friendshipController.getPendingRequests);
router.get("/sent-requests", authMiddleware, friendshipController.getSentRequests);
router.get("/search/:query", authMiddleware, friendshipController.searchUsers);
router.get("/status/:userId", authMiddleware, friendshipController.getFriendshipStatus);

module.exports = router;