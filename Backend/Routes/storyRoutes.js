// routes/storyRoutes.js
const express = require('express');
const router = express.Router();
const storyController = require('../Controllers/storyController');
const authMiddleware = require('../middleware/authMiddleware');
const { handleStoryMedia } = require('../middleware/uploadMiddleware');

// جميع Routes تتطلب مصادقة
router.use(authMiddleware);

/**
 * @route   POST /api/stories
 * @desc    إنشاء قصة جديدة
 * @access  Private
 */
router.post('/', handleStoryMedia, storyController.createStory);

/**
 * @route   GET /api/stories/friends
 * @desc    جلب قصص الأصدقاء
 * @access  Private
 */
router.get('/friends', storyController.getFriendsStories);

/**
 * @route   GET /api/stories/user/:userId
 * @desc    جلب قصص مستخدم معين
 * @access  Private
 */
router.get('/user/:userId', storyController.getUserStories);

/**
 * @route   POST /api/stories/:storyId/view
 * @desc    تسجيل مشاهدة قصة
 * @access  Private
 */
router.post('/:storyId/view', storyController.viewStory);

/**
 * @route   GET /api/stories/:storyId/viewers
 * @desc    جلب مشاهدي قصة معينة
 * @access  Private (owner only)
 */
router.get('/:storyId/viewers', storyController.getStoryViewers);

/**
 * @route   DELETE /api/stories/:storyId
 * @desc    حذف قصة
 * @access  Private
 */
router.delete('/:storyId', storyController.deleteStory);

module.exports = router;