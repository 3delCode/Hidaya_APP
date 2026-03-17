// controllers/postController.js
const db = require("../Config/db");
const { getImageUrl } = require("../middleware/uploadMiddleware");
const moderationService = require("../services/moderationService");

// =====================================
// 🎨 CONSOLE COLORS & STYLES
// =====================================
const colors = {
  gold: "\x1b[38;5;214m",
  green: "\x1b[38;5;82m",
  blue: "\x1b[38;5;39m",
  purple: "\x1b[38;5;213m",
  yellow: "\x1b[38;5;226m",
  orange: "\x1b[38;5;202m",
  red: "\x1b[38;5;196m",
  reset: "\x1b[0m",
};

const printBox = (title, color, content) => {
  const width = 70;
  const titleLine = `${color}║${" ".repeat(Math.floor((width - title.length - 4) / 2))}${title}${" ".repeat(Math.ceil((width - title.length - 4) / 2))}${color}║${colors.reset}`;

  console.log(`\n${color}╔${"═".repeat(width)}╗${colors.reset}`);
  console.log(titleLine);
  console.log(`${color}╠${"═".repeat(width)}╣${colors.reset}`);
  content.forEach((line) => console.log(line));
  console.log(`${color}╚${"═".repeat(width)}╝${colors.reset}\n`);
};

const postController = {
  // =====================================
  // ✅ إنشاء منشور جديد (مع الرقابة)
  // =====================================
  createPost: async (req, res) => {
    try {
      const { content } = req.body;
      const userId = req.user.id;
      const mediaPath = req.uploadedFile?.path || null;
      const mediaType = req.uploadedFile?.mediaType || null;

      if (!content && !mediaPath) {
        return res.status(400).json({
          success: false,
          message: "محتوى المنشور أو الوسائط مطلوب",
        });
      }

      // حفظ المنشور مؤقتاً
      const [result] = await db.query(
        `INSERT INTO posts 
         (user_id, content, media, type, status) 
         VALUES (?, ?, ?, ?, 'pending')`,
        [userId, content, mediaPath, mediaType],
      );

      const postId = result.insertId;

      // 🤖 تشغيل الرقابة الآلية
      const mediaUrl = mediaPath ? `${req.protocol}://${req.get('host')}${mediaPath}` : null;
      
      const moderationResult = await moderationService.moderatePost({
        content,
        mediaUrl,
        mediaType,
        userId,
        postId
      });

      // تحديث حالة المنشور بناءً على نتيجة الرقابة
      let status = 'active';
      let message = '✅ تم إنشاء المنشور بنجاح';
      let statusColor = colors.green;
      let statusEmoji = '✅';

      if (moderationResult.action.type === 'block') {
        status = 'hidden';
        message = '❌ المنشور يحتوي على محتوى غير مناسب';
        statusColor = colors.red;
        statusEmoji = '❌';
      } else if (moderationResult.action.type === 'review') {
        status = 'pending';
        message = '⚠️ المنشور قيد المراجعة';
        statusColor = colors.yellow;
        statusEmoji = '⚠️';
      } else if (moderationResult.action.type === 'warn') {
        status = 'hidden';
        message = '⚠️ تم إخفاء المنشور (إنذار)';
        statusColor = colors.orange;
        statusEmoji = '⚠️';
      }

      await db.query(
        `UPDATE posts SET status = ? WHERE id = ?`,
        [status, postId]
      );

      // 🖨️ طباعة النتيجة في Console
      printBox(`${statusEmoji} POST CREATION RESULT`, statusColor, [
        `${statusColor}║ 🆔 Post ID: ${colors.gold}${postId}${colors.reset}`,
        `${statusColor}║ 👤 Author: ${colors.gold}${req.user.name}${colors.reset}`,
        `${statusColor}║ 📝 Content: ${colors.gold}${content ? content.substring(0, 50) + (content.length > 50 ? '...' : '') : '—'}${colors.reset}`,
        `${statusColor}║ 🎬 Media: ${colors.gold}${mediaType || 'none'}${colors.reset}`,
        `${statusColor}║ 🤖 AI Confidence: ${colors.gold}${Math.round(moderationResult.totalConfidence * 100)}%${colors.reset}`,
        `${statusColor}║ 📊 Status: ${colors.gold}${status}${colors.reset}`,
        `${statusColor}║ 📋 Action: ${colors.gold}${moderationResult.action.type} - ${moderationResult.action.message}${colors.reset}`,
      ]);

      // لو المنشور مرفوض (إنذار أو حظر)، نرجع error 400 مع التفاصيل
      if (status === 'hidden' || status === 'pending') {
        return res.status(400).json({
          success: false,
          message: moderationResult.action.message,
          moderation: {
            action: moderationResult.action.type,
            reason: moderationResult.action.message,
            confidence: moderationResult.totalConfidence,
            flaggedWords: moderationResult.flaggedWords || [],
            isFirstViolation: true
          }
        });
      }

      // جلب المنشور كامل (للمنشورات الناجحة)
      const [posts] = await db.query(
        `SELECT p.*, u.name as user_name, u.photo as user_photo 
         FROM posts p
         JOIN users u ON p.user_id = u.id
         WHERE p.id = ?`,
        [postId],
      );

      const post = posts[0];

      // تجهيز الروابط
      if (post.media) {
        if (post.type === "image") post.image = `${req.protocol}://${req.get('host')}${post.media}`;
        else if (post.type === "video") post.video = `${req.protocol}://${req.get('host')}${post.media}`;
      }
      post.user_photo = `${req.protocol}://${req.get('host')}${post.user_photo}`;

      res.json({
        success: true,
        message,
        post,
      });

    } catch (error) {
      printBox("❌ ERROR CREATING POST", colors.red, [
        `${colors.red}║ ${error.message}${colors.reset}`,
      ]);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب كل المنشورات (Feed)
  // =====================================
  getFeed: async (req, res) => {
    try {
      const [posts] = await db.query(
        `SELECT 
          p.*,
          u.name as user_name,
          u.photo as user_photo,
          (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count,
          (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE p.status = 'active'
        ORDER BY p.created_at DESC
        LIMIT 50`,
      );

      const postsWithMedia = posts.map((post) => {
        const mediaPost = { ...post };
        mediaPost.user_photo = getImageUrl(req, post.user_photo);

        if (post.media) {
          if (post.type === "image")
            mediaPost.image = getImageUrl(req, post.media);
          else if (post.type === "video")
            mediaPost.video = getImageUrl(req, post.media);
        }

        return mediaPost;
      });

      printBox("📊 FEED FETCHED", colors.blue, [
        `${colors.blue}║ 📦 TOTAL: ${colors.gold}${postsWithMedia.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: postsWithMedia.length,
        posts: postsWithMedia,
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في جلب المنشورات:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب منشور واحد
  // =====================================
  getPostById: async (req, res) => {
    try {
      const { postId } = req.params;

      const [posts] = await db.query(
        `SELECT p.*, u.name as user_name, u.photo as user_photo
        FROM posts p
        JOIN users u ON p.user_id = u.id
        WHERE p.id = ? AND p.status = 'active'`,
        [postId],
      );

      if (posts.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المنشور غير موجود",
        });
      }

      const post = posts[0];

      if (post.media) {
        if (post.type === "image") post.image = getImageUrl(req, post.media);
        else if (post.type === "video") post.video = getImageUrl(req, post.media);
      }
      post.user_photo = getImageUrl(req, post.user_photo);

      res.json({ success: true, post });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في جلب المنشور:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ تعديل منشور
  // =====================================
  updatePost: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;
      const { content } = req.body;

      const [posts] = await db.query("SELECT * FROM posts WHERE id = ?", [postId]);

      if (posts.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المنشور غير موجود",
        });
      }

      if (posts[0].user_id !== userId && req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "لا تملك صلاحية تعديل هذا المنشور",
        });
      }

      await db.query(
        "UPDATE posts SET content = ?, updated_at = NOW() WHERE id = ?",
        [content, postId],
      );

      const [updatedPosts] = await db.query(
        `SELECT p.*, u.name as user_name, u.photo as user_photo 
         FROM posts p
         JOIN users u ON p.user_id = u.id
         WHERE p.id = ?`,
        [postId],
      );

      const updatedPost = updatedPosts[0];

      if (updatedPost.media) {
        if (updatedPost.type === "image")
          updatedPost.image = getImageUrl(req, updatedPost.media);
        else if (updatedPost.type === "video")
          updatedPost.video = getImageUrl(req, updatedPost.media);
      }
      updatedPost.user_photo = getImageUrl(req, updatedPost.user_photo);

      printBox("✏️ POST UPDATED", colors.yellow, [
        `${colors.yellow}║ 🆔 ID: ${colors.gold}${postId}${colors.reset}`,
        `${colors.yellow}║ 👤 AUTHOR: ${colors.gold}${updatedPost.user_name}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم تعديل المنشور",
        post: updatedPost,
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في تعديل المنشور:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ حذف منشور
  // =====================================
  deletePost: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;

      const [posts] = await db.query("SELECT user_id FROM posts WHERE id = ?", [postId]);

      if (posts.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المنشور غير موجود",
        });
      }

      if (posts[0].user_id !== userId && req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "لا تملك صلاحية حذف هذا المنشور",
        });
      }

      await db.query("DELETE FROM posts WHERE id = ?", [postId]);

      printBox("🗑️ POST DELETED", colors.red, [
        `${colors.red}║ 🆔 POST ID: ${colors.gold}${postId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حذف المنشور",
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في حذف المنشور:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ إعجاب/إلغاء إعجاب
  // =====================================
  toggleLike: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;

      const [posts] = await db.query("SELECT id FROM posts WHERE id = ?", [postId]);
      if (posts.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المنشور غير موجود",
        });
      }

      const [existingLike] = await db.query(
        "SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?",
        [postId, userId],
      );

      let liked;
      let newLikesCount;

      if (existingLike.length > 0) {
        await db.query(
          "DELETE FROM post_likes WHERE post_id = ? AND user_id = ?",
          [postId, userId],
        );

        await db.query(
          "UPDATE posts SET likes_count = likes_count - 1 WHERE id = ?",
          [postId],
        );

        liked = false;
      } else {
        await db.query(
          "INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)",
          [postId, userId],
        );

        await db.query(
          "UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?",
          [postId],
        );

        liked = true;
      }

      const [result] = await db.query(
        "SELECT likes_count FROM posts WHERE id = ?",
        [postId],
      );
      newLikesCount = result[0].likes_count;

      const emoji = liked ? "❤️" : "💔";
      printBox(`${emoji} LIKE TOGGLED`, liked ? colors.green : colors.orange, [
        `${liked ? colors.green : colors.orange}║ 🆔 Post ID: ${colors.gold}${postId}${colors.reset}`,
        `${liked ? colors.green : colors.orange}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${liked ? colors.green : colors.orange}║ ❤️ New Count: ${colors.gold}${newLikesCount}${colors.reset}`,
        `${liked ? colors.green : colors.orange}║ 📊 Status: ${colors.gold}${liked ? 'Liked' : 'Unliked'}${colors.reset}`,
      ]);

      res.json({
        success: true,
        liked: liked,
        likesCount: newLikesCount,
        message: liked ? "تم الإعجاب" : "تم إلغاء الإعجاب",
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في الإعجاب:${colors.reset}`, error.message);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ إضافة تعليق
  // =====================================
  addComment: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;
      const { content } = req.body;

      if (!content) {
        return res.status(400).json({
          success: false,
          message: "محتوى التعليق مطلوب",
        });
      }

      const [result] = await db.query(
        "INSERT INTO post_comments (post_id, user_id, content) VALUES (?, ?, ?)",
        [postId, userId, content],
      );

      await db.query(
        "UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?",
        [postId],
      );

      const [comments] = await db.query(
        `SELECT c.*, u.name, u.photo 
         FROM post_comments c
         JOIN users u ON c.user_id = u.id
         WHERE c.id = ?`,
        [result.insertId],
      );

      const comment = comments[0];
      comment.user_photo = getImageUrl(req, comment.photo);

      printBox("💬 COMMENT ADDED", colors.purple, [
        `${colors.purple}║ 🆔 Post ID: ${colors.gold}${postId}${colors.reset}`,
        `${colors.purple}║ 👤 User: ${colors.gold}${comment.name}${colors.reset}`,
        `${colors.purple}║ 💬 Comment ID: ${colors.gold}${result.insertId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم إضافة التعليق",
        comment,
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في إضافة تعليق:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب تعليقات منشور
  // =====================================
  getComments: async (req, res) => {
    try {
      const { postId } = req.params;

      const [comments] = await db.query(
        `SELECT c.*, u.name, u.photo 
         FROM post_comments c
         JOIN users u ON c.user_id = u.id
         WHERE c.post_id = ?
         ORDER BY c.created_at ASC`,
        [postId],
      );

      const commentsWithPhotos = comments.map((comment) => ({
        ...comment,
        user_photo: getImageUrl(req, comment.photo),
      }));

      printBox("📋 COMMENTS FETCHED", colors.cyan, [
        `${colors.cyan}║ 🆔 Post ID: ${colors.gold}${postId}${colors.reset}`,
        `${colors.cyan}║ 💬 Total: ${colors.gold}${comments.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: commentsWithPhotos.length,
        comments: commentsWithPhotos,
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في جلب التعليقات:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ⭐ حفظ منشور (جديد)
  // =====================================
  savePost: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;

      // التحقق من وجود المنشور
      const [posts] = await db.query("SELECT id FROM posts WHERE id = ?", [postId]);
      if (posts.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المنشور غير موجود",
        });
      }

      // التحقق من عدم تكرار الحفظ
      const [existing] = await db.query(
        "SELECT * FROM saved_posts WHERE user_id = ? AND post_id = ?",
        [userId, postId]
      );

      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: "المنشور محفوظ بالفعل",
        });
      }

      // حفظ المنشور
      await db.query(
        "INSERT INTO saved_posts (user_id, post_id) VALUES (?, ?)",
        [userId, postId]
      );

      printBox("⭐ POST SAVED", colors.green, [
        `${colors.green}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.green}║ 📝 Post ID: ${colors.gold}${postId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حفظ المنشور",
        saved: true
      });

    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في حفظ المنشور:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ⭐ إلغاء حفظ منشور (جديد)
  // =====================================
  unsavePost: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;

      await db.query(
        "DELETE FROM saved_posts WHERE user_id = ? AND post_id = ?",
        [userId, postId]
      );

      printBox("🗑️ POST UNSAVED", colors.orange, [
        `${colors.orange}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.orange}║ 📝 Post ID: ${colors.gold}${postId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم إزالة المنشور من المحفوظات",
        saved: false
      });

    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في إزالة المنشور:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ⭐ جلب المنشورات المحفوظة للمستخدم (جديد)
  // =====================================
  getSavedPosts: async (req, res) => {
    try {
      const userId = req.user.id;

      const [saved] = await db.query(
        `SELECT p.*, 
                u.name as user_name, 
                u.photo as user_photo,
                sp.created_at as saved_at,
                (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count,
                (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comments_count
         FROM saved_posts sp
         JOIN posts p ON sp.post_id = p.id
         JOIN users u ON p.user_id = u.id
         WHERE sp.user_id = ?
         ORDER BY sp.created_at DESC`,
        [userId]
      );

      const savedWithMedia = saved.map((post) => {
        const mediaPost = { ...post };
        mediaPost.user_photo = getImageUrl(req, post.user_photo);

        if (post.media) {
          if (post.type === "image")
            mediaPost.image = getImageUrl(req, post.media);
          else if (post.type === "video")
            mediaPost.video = getImageUrl(req, post.media);
        }

        return mediaPost;
      });

      printBox("⭐ SAVED POSTS FETCHED", colors.blue, [
        `${colors.blue}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.blue}║ 📝 Total Saved: ${colors.gold}${saved.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: saved.length,
        posts: savedWithMedia
      });

    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في جلب المحفوظات:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ⭐ التحقق مما إذا كان المنشور محفوظاً (جديد)
  // =====================================
  checkSaved: async (req, res) => {
    try {
      const postId = req.params.postId;
      const userId = req.user.id;

      const [saved] = await db.query(
        "SELECT * FROM saved_posts WHERE user_id = ? AND post_id = ?",
        [userId, postId]
      );

      res.json({
        success: true,
        saved: saved.length > 0
      });

    } catch (error) {
      console.error(`${colors.red}❌ [Posts] خطأ في التحقق:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = postController;