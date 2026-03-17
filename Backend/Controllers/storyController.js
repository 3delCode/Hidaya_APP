// controllers/storyController.js
const db = require("../Config/db");
const { getImageUrl } = require("../middleware/uploadMiddleware");
const fs = require('fs');
const path = require('path');

// =====================================
// 🎨 CONSOLE COLORS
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

const storyController = {
  // =====================================
  // ✅ إنشاء قصة جديدة
  // =====================================
  createStory: async (req, res) => {
    try {
      const userId = req.user.id;
      const { text, bg_color, text_color } = req.body;
      
      if (!req.uploadedFile) {
        return res.status(400).json({
          success: false,
          message: "الرجاء اختيار صورة أو فيديو للقصة"
        });
      }

      const mediaPath = req.uploadedFile.path;
      const mediaType = req.uploadedFile.mediaType;

      const [result] = await db.query(
        `INSERT INTO stories (user_id, media, media_type, text, bg_color, text_color)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, mediaPath, mediaType, text || null, bg_color || '#1a3b32', text_color || '#ffffff']
      );

      const [stories] = await db.query(
        `SELECT s.*, u.name as user_name, u.photo as user_photo
         FROM stories s
         JOIN users u ON s.user_id = u.id
         WHERE s.id = ?`,
        [result.insertId]
      );

      const story = stories[0];
      story.media = getImageUrl(req, story.media);
      story.user_photo = getImageUrl(req, story.user_photo);

      // إنشاء إحصائيات للقصة
      await db.query(
        `INSERT INTO story_stats (story_id) VALUES (?)`,
        [result.insertId]
      );

      printBox("📱 STORY CREATED", colors.green, [
        `${colors.green}║ 👤 User: ${colors.gold}${story.user_name}${colors.reset}`,
        `${colors.green}║ 🆔 Story ID: ${colors.gold}${story.id}${colors.reset}`,
        `${colors.green}║ 🎬 Type: ${colors.gold}${mediaType}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم إنشاء القصة بنجاح",
        story
      });

    } catch (error) {
      console.error(`${colors.red}❌ خطأ في إنشاء القصة:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
// ✅ جلب قصص الأصدقاء (للمستخدم الحالي) - معدل
// =====================================
getFriendsStories: async (req, res) => {
  try {
    const userId = req.user.id;
    console.log("👤 جلب قصص الأصدقاء للمستخدم:", userId);

    // جلب أصدقاء المستخدم
    const [friends] = await db.query(
      `SELECT DISTINCT 
        CASE 
          WHEN f.user_id = ? THEN f.friend_id 
          ELSE f.user_id 
        END as friend_id
       FROM friendships f
       WHERE (f.user_id = ? OR f.friend_id = ?) AND f.status = 'accepted'`,
      [userId, userId, userId]
    );

    const friendIds = friends.map(f => f.friend_id);
    friendIds.push(userId); // إضافة المستخدم نفسه

    console.log("👥 friendIds:", friendIds);

    if (friendIds.length === 0) {
      return res.json({ success: true, stories: [] });
    }

    // بناء placeholders ديناميكياً
    const placeholders = friendIds.map(() => '?').join(',');
    
    // جلب القصص النشطة
    const [stories] = await db.query(
      `SELECT s.*, 
              u.name as user_name, 
              u.photo as user_photo,
              (SELECT COUNT(*) FROM story_views WHERE story_id = s.id) as views_count,
              (SELECT COUNT(*) FROM story_views WHERE story_id = s.id AND user_id = ?) as viewed_by_me
       FROM stories s
       JOIN users u ON s.user_id = u.id
       WHERE s.user_id IN (${placeholders}) AND s.expires_at > NOW()
       ORDER BY s.user_id, s.created_at DESC`,
      [userId, ...friendIds]
    );

    console.log("📊 عدد القصص:", stories.length);

    // تجميع القصص حسب المستخدم
    const storiesByUser = {};
    stories.forEach(story => {
      if (!storiesByUser[story.user_id]) {
        storiesByUser[story.user_id] = {
          user_id: story.user_id,
          user_name: story.user_name,
          user_photo: getImageUrl(req, story.user_photo),
          stories: [],
          hasUnviewed: false
        };
      }
      
      // تنسيق الصورة
      story.media = getImageUrl(req, story.media);
      
      storiesByUser[story.user_id].stories.push({
        id: story.id,
        media: story.media,
        media_type: story.media_type,
        text: story.text,
        bg_color: story.bg_color,
        text_color: story.text_color,
        created_at: story.created_at,
        expires_at: story.expires_at,
        viewed_by_me: story.viewed_by_me === 1,
        views_count: story.views_count
      });
      
      if (!story.viewed_by_me) {
        storiesByUser[story.user_id].hasUnviewed = true;
      }
    });

    const result = Object.values(storiesByUser);

    printBox("📱 FRIENDS STORIES", colors.blue, [
      `${colors.blue}║ 👥 Users with stories: ${colors.gold}${result.length}${colors.reset}`,
      `${colors.blue}║ 📊 Total stories: ${colors.gold}${stories.length}${colors.reset}`,
    ]);

    res.json({
      success: true,
      stories: result
    });

  } catch (error) {
    console.error(`${colors.red}❌ خطأ في جلب القصص:${colors.reset}`, error);
    res.status(500).json({ success: false, message: error.message });
  }
},

  // =====================================
  // ✅ مشاهدة قصة (تسجيل مشاهدة)
  // =====================================
  viewStory: async (req, res) => {
    try {
      const storyId = req.params.storyId;
      const userId = req.user.id;

      // التحقق من وجود القصة
      const [stories] = await db.query(
        `SELECT * FROM stories WHERE id = ? AND expires_at > NOW()`,
        [storyId]
      );

      if (stories.length === 0) {
        return res.status(404).json({
          success: false,
          message: "القصة غير موجودة أو منتهية الصلاحية"
        });
      }

      // تسجيل المشاهدة (إذا لم تكن مسجلة مسبقاً)
      await db.query(
        `INSERT IGNORE INTO story_views (story_id, user_id) VALUES (?, ?)`,
        [storyId, userId]
      );

      // تحديث إحصائيات المشاهدة
      await db.query(
        `UPDATE story_stats SET views = views + 1 WHERE story_id = ?`,
        [storyId]
      );

      // تحديث عدد المشاهدات في جدول القصص
      await db.query(
        `UPDATE stories SET viewed_count = viewed_count + 1 WHERE id = ?`,
        [storyId]
      );

      res.json({
        success: true,
        message: "✅ تم تسجيل المشاهدة"
      });

    } catch (error) {
      console.error(`${colors.red}❌ خطأ في تسجيل المشاهدة:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب مشاهدي قصة معينة
  // =====================================
  getStoryViewers: async (req, res) => {
    try {
      const storyId = req.params.storyId;
      const userId = req.user.id;

      // التحقق من ملكية القصة
      const [stories] = await db.query(
        `SELECT user_id FROM stories WHERE id = ?`,
        [storyId]
      );

      if (stories.length === 0) {
        return res.status(404).json({
          success: false,
          message: "القصة غير موجودة"
        });
      }

      if (stories[0].user_id !== userId) {
        return res.status(403).json({
          success: false,
          message: "غير مصرح بمشاهدة هذه البيانات"
        });
      }

      const [viewers] = await db.query(
        `SELECT u.id, u.name, u.photo, sv.viewed_at
         FROM story_views sv
         JOIN users u ON sv.user_id = u.id
         WHERE sv.story_id = ?
         ORDER BY sv.viewed_at DESC`,
        [storyId]
      );

      const viewersWithPhotos = viewers.map(v => ({
        ...v,
        photo: getImageUrl(req, v.photo)
      }));

      printBox("👁️ STORY VIEWERS", colors.purple, [
        `${colors.purple}║ 📊 Total viewers: ${colors.gold}${viewers.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        viewers: viewersWithPhotos
      });

    } catch (error) {
      console.error(`${colors.red}❌ خطأ في جلب المشاهدين:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ حذف قصة
  // =====================================
  deleteStory: async (req, res) => {
    try {
      const storyId = req.params.storyId;
      const userId = req.user.id;

      const [stories] = await db.query(
        `SELECT media FROM stories WHERE id = ? AND user_id = ?`,
        [storyId, userId]
      );

      if (stories.length === 0) {
        return res.status(404).json({
          success: false,
          message: "القصة غير موجودة أو لا تملك صلاحية حذفها"
        });
      }

      // حذف الملف الفعلي
      const mediaPath = stories[0].media;
      if (mediaPath) {
        const fullPath = path.join(__dirname, '..', mediaPath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }

      // حذف القصة (الـ foreign keys هتحذف الـ views والـ stats تلقائياً)
      await db.query(`DELETE FROM stories WHERE id = ?`, [storyId]);

      printBox("🗑️ STORY DELETED", colors.orange, [
        `${colors.orange}║ 🆔 Story ID: ${colors.gold}${storyId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حذف القصة"
      });

    } catch (error) {
      console.error(`${colors.red}❌ خطأ في حذف القصة:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ تنظيف القصص المنتهية (وظيفة للسيرفر)
  // =====================================
  cleanExpiredStories: async () => {
    try {
      const [stories] = await db.query(
        `SELECT media FROM stories WHERE expires_at <= NOW()`,
        []
      );

      // حذف الملفات
      stories.forEach(story => {
        if (story.media) {
          const fullPath = path.join(__dirname, '..', story.media);
          if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
          }
        }
      });

      // حذف القصص من قاعدة البيانات
      await db.query(`DELETE FROM stories WHERE expires_at <= NOW()`);

      console.log(`${colors.cyan}🧹 تم تنظيف القصص المنتهية${colors.reset}`);
    } catch (error) {
      console.error(`${colors.red}❌ خطأ في تنظيف القصص:${colors.reset}`, error.message);
    }
  },
  getUserStories: async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    const [stories] = await db.query(
      `SELECT s.*, 
              u.name as user_name, 
              u.photo as user_photo,
              (SELECT COUNT(*) FROM story_views WHERE story_id = s.id) as views_count,
              (SELECT COUNT(*) FROM story_views WHERE story_id = s.id AND user_id = ?) as viewed_by_me
       FROM stories s
       JOIN users u ON s.user_id = u.id
       WHERE s.user_id = ? AND s.expires_at > NOW()
       ORDER BY s.created_at DESC`,
      [currentUserId, userId]
    );

    const storiesWithPhotos = stories.map(story => ({
      ...story,
      media: getImageUrl(req, story.media),
      user_photo: getImageUrl(req, story.user_photo)
    }));

    res.json({
      success: true,
      stories: storiesWithPhotos
    });

  } catch (error) {
    console.error('❌ خطأ في جلب قصص المستخدم:', error);
    res.status(500).json({ success: false, message: error.message });
  }
    }
}

module.exports = storyController;