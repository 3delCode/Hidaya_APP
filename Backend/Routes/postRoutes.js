const express = require("express");
const router = express.Router();
const postController = require("../Controllers/postController");
const authMiddleware = require("../middleware/authMiddleware");
const { handlePostMedia } = require("../middleware/uploadMiddleware");

router.post("/", authMiddleware, handlePostMedia, postController.createPost);
router.get("/feed", postController.getFeed);
router.get("/:postId", postController.getPostById);
router.put("/:postId", authMiddleware, postController.updatePost);
router.delete("/:postId", authMiddleware, postController.deletePost);
router.post("/:postId/like", authMiddleware, postController.toggleLike);
router.post("/:postId/comment", authMiddleware, postController.addComment);
router.get("/:postId/comments", postController.getComments);
router.post("/:postId/save", authMiddleware, postController.savePost);
router.delete("/:postId/save", authMiddleware, postController.unsavePost);
router.get("/user/saved", authMiddleware, postController.getSavedPosts);
router.get("/:postId/saved", authMiddleware, postController.checkSaved);

module.exports = router;