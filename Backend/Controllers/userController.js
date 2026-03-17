// controllers/userController.js
const db = require("../Config/db");
const bcrypt = require("bcryptjs");
const { getImageUrl, deleteOldPhoto } = require("../middleware/uploadMiddleware");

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
  gray: "\x1b[38;5;245m",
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

// =====================================
// 🎯 دالة حساب مستوى الثقة
// =====================================
const calculateTrustLevel = (violations) => {
    if (!violations || violations.total_violations === 0) {
        return {
            level: 'ممتاز',
            color: colors.green,
            emoji: '🟢',
            score: 100
        };
    }
    
    const total = violations.total_violations || 0;
    const recent = violations.recent_violations || 0;
    
    let score = 100 - (total * 10) - (recent * 5);
    score = Math.max(0, Math.min(100, score));
    
    if (score > 80) {
        return {
            level: 'ممتاز',
            color: colors.green,
            emoji: '🟢',
            score
        };
    } else if (score > 60) {
        return {
            level: 'جيد',
            color: colors.blue,
            emoji: '🔵',
            score
        };
    } else if (score > 40) {
        return {
            level: 'متوسط',
            color: colors.yellow,
            emoji: '🟡',
            score
        };
    } else if (score > 20) {
        return {
            level: 'ضعيف',
            color: colors.orange,
            emoji: '🟠',
            score
        };
    } else {
        return {
            level: 'محظور',
            color: colors.red,
            emoji: '🔴',
            score
        };
    }
};

const userController = {
  // =====================================
  // ✅ جلب الملف الشخصي للمستخدم الحالي (مع الرقابة)
  // =====================================
  getProfile: async (req, res) => {
    try {
      const userId = req.user.id;

      printBox("👤 FETCH USER PROFILE", colors.blue, [
        `${colors.blue}║ 👤 User: ${colors.gold}${req.user.name || userId}${colors.reset}`,
        `${colors.blue}║ 🆔 ID: ${colors.gold}${userId}${colors.reset}`,
      ]);

      const [users] = await db.query(
        `SELECT 
          id, name, email, phone, role, status, photo, banner, bio, created_at,
          (SELECT COUNT(*) FROM posts WHERE user_id = users.id) as posts_count
        FROM users 
        WHERE id = ?`,
        [userId],
      );

      if (users.length === 0) {
        printBox("❌ خطأ", colors.red, [
          `${colors.red}║ User is Not Found ${userId}${colors.reset}`,
        ]);
        return res.status(404).json({
          success: false,
          message: "المستخدم غير موجود",
        });
      }

      const user = users[0];

      // =====================================
      // 🔍 جلب معلومات المخالفات للمستخدم
      // =====================================
      const [violations] = await db.query(
          `SELECT 
              COUNT(*) as total_violations,
              SUM(CASE WHEN created_at > DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as recent_violations,
              MAX(confidence_score) as max_confidence,
              GROUP_CONCAT(DISTINCT violation_type) as violation_types
           FROM moderation_violations 
           WHERE user_id = ?`,
          [userId]
      );

      // جلب الحظر النشط
      const [activeBan] = await db.query(
          `SELECT * FROM moderation_bans 
           WHERE user_id = ? AND (expires_at > NOW() OR expires_at IS NULL)
           ORDER BY created_at DESC LIMIT 1`,
          [userId]
      );

      // إضافة قيم افتراضية للمتابعين
      user.followers = 0;
      user.following = 0;

      // إضافة معلومات الرقابة
      user.moderation = {
          violations: violations[0] || { 
              total_violations: 0, 
              recent_violations: 0,
              max_confidence: 0,
              violation_types: ''
          },
          activeBan: activeBan[0] || null,
          trustLevel: calculateTrustLevel(violations[0])
      };

      // تجهيز روابط الصور
      user.photo = getImageUrl(req, user.photo);
      user.banner = getImageUrl(req, user.banner);

      // تحضير محتوى الـ PrintBox
      const trustEmoji = user.moderation.trustLevel.emoji;
      const trustLevel = user.moderation.trustLevel.level;
      const trustScore = user.moderation.trustLevel.score;
      
      const violationCount = user.moderation.violations.total_violations;
      const violationColor = violationCount > 0 ? colors.yellow : colors.green;

      printBox("✅ FETCH USER PROFILE SUCCESSFULLY", colors.green, [
        `${colors.green}║ 👤 Name: ${colors.gold}${user.name}${colors.reset}`,
        `${colors.green}║ 📧 Email: ${colors.gold}${user.email}${colors.reset}`,
        `${colors.green}║ 📱 Phone: ${colors.gold}${user.phone}${colors.reset}`,
        `${colors.green}║ 🎭 Role: ${colors.gold}${user.role}${colors.reset}`,
        `${colors.green}║ 📊 Posts: ${colors.gold}${user.posts_count}${colors.reset}`,
        `${violationColor}║ ⚠️ Violations: ${colors.gold}${violationCount}${colors.reset}`,
        `${user.moderation.trustLevel.color}║ ${trustEmoji} Trust: ${colors.gold}${trustLevel} (${trustScore}%)${colors.reset}`,
      ]);

      res.json({
        success: true,
        user,
      });
    } catch (error) {
      printBox("❌ خطأ في جلب الملف الشخصي", colors.red, [
        `${colors.red}║ ${error.message}${colors.reset}`,
      ]);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ جلب ملف مستخدم معين (للمشاهدة) - مع الرقابة
  // =====================================
  getUserProfile: async (req, res) => {
    try {
      const { userId } = req.params;

      const [users] = await db.query(
        `SELECT 
          id, name, email, phone, photo, banner, bio, created_at,
          (SELECT COUNT(*) FROM posts WHERE user_id = users.id) as posts_count
        FROM users 
        WHERE id = ?`,
        [userId],
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المستخدم غير موجود",
        });
      }

      const user = users[0];

      // =====================================
      // 🔍 جلب معلومات المخالفات للمستخدم
      // =====================================
      const [violations] = await db.query(
          `SELECT 
              COUNT(*) as total_violations,
              SUM(CASE WHEN created_at > DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as recent_violations
           FROM moderation_violations 
           WHERE user_id = ?`,
          [userId]
      );

      // جلب الحظر النشط
      const [activeBan] = await db.query(
          `SELECT * FROM moderation_bans 
           WHERE user_id = ? AND (expires_at > NOW() OR expires_at IS NULL)`,
          [userId]
      );

      // إضافة معلومات الرقابة
      user.moderation = {
          violations: violations[0]?.total_violations || 0,
          recentViolations: violations[0]?.recent_violations || 0,
          isBanned: activeBan.length > 0,
          banInfo: activeBan[0] || null
      };

      // تجهيز روابط الصور
      user.photo = getImageUrl(req, user.photo);
      user.banner = getImageUrl(req, user.banner);

      printBox("👤 USER PROFILE FETCHED", colors.blue, [
        `${colors.blue}║ 👤 User: ${colors.gold}${user.name}${colors.reset}`,
        `${colors.blue}║ 🆔 ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.blue}║ 📊 Posts: ${colors.gold}${user.posts_count}${colors.reset}`,
        `${user.moderation.isBanned ? colors.red : colors.green}║ 🚫 Banned: ${colors.gold}${user.moderation.isBanned ? 'نعم' : 'لا'}${colors.reset}`,
        `${user.moderation.violations > 0 ? colors.yellow : colors.green}║ ⚠️ Violations: ${colors.gold}${user.moderation.violations}${colors.reset}`,
      ]);

      res.json({
        success: true,
        user,
      });
    } catch (error) {
      console.error("❌ خطأ في جلب ملف المستخدم:", error.message);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ جلب إحصائيات مستخدم
  // =====================================
  getUserStats: async (req, res) => {
    try {
      const { userId } = req.params;

      // جلب عدد المنشورات
      const [postsResult] = await db.query(
        "SELECT COUNT(*) as count FROM posts WHERE user_id = ?",
        [userId],
      );

      // جلب عدد الأصدقاء
      const [friendsResult] = await db.query(
        `SELECT COUNT(*) as count FROM friendships 
         WHERE (user_id = ? OR friend_id = ?) AND status = 'accepted'`,
        [userId, userId],
      );

      // جلب إحصائيات المسابقات
      const [compResults] = await db.query(
        `SELECT 
          COUNT(*) as competitions_count,
          COALESCE(SUM(score), 0) as total_score,
          COALESCE(AVG(score), 0) as avg_score,
          COALESCE(MAX(score), 0) as best_score
        FROM competitions_results 
        WHERE user_id = ? AND status = 'completed'`,
        [userId],
      );

      const stats = {
        postsCount: postsResult[0].count || 0,
        friendsCount: friendsResult[0].count || 0,
        competitionsCount: compResults[0].competitions_count || 0,
        totalScore: compResults[0].total_score || 0,
        avgScore: Math.round(compResults[0].avg_score) || 0,
        bestScore: compResults[0].best_score || 0,
      };

      printBox("📊 USER STATS FETCHED", colors.cyan, [
        `${colors.cyan}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.cyan}║ 📝 Posts: ${colors.gold}${stats.postsCount}${colors.reset}`,
        `${colors.cyan}║ 👥 Friends: ${colors.gold}${stats.friendsCount}${colors.reset}`,
        `${colors.cyan}║ 🏆 Competitions: ${colors.gold}${stats.competitionsCount}${colors.reset}`,
        `${colors.cyan}║ 💰 Total Score: ${colors.gold}${stats.totalScore}${colors.reset}`,
      ]);

      res.json({
        success: true,
        stats,
      });
    } catch (error) {
      console.error("❌ خطأ في جلب إحصائيات المستخدم:", error.message);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ جلب منشورات مستخدم
  // =====================================
  getUserPosts: async (req, res) => {
    try {
      const { userId } = req.params;

      const [posts] = await db.query(
        `SELECT p.*, u.name as user_name, u.photo as user_photo
         FROM posts p
         JOIN users u ON p.user_id = u.id
         WHERE p.user_id = ? AND p.status = 'active'
         ORDER BY p.created_at DESC`,
        [userId],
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

      printBox("📥 USER POSTS FETCHED", colors.blue, [
        `${colors.blue}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.blue}║ 📝 Total Posts: ${colors.gold}${posts.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        posts: postsWithMedia,
      });
    } catch (error) {
      console.error("❌ ERROR IN FETCHING POSTS", error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ تحديث الصورة الشخصية
  // =====================================
  updatePhoto: async (req, res) => {
    try {
      if (!req.uploadedFile) {
        return res.status(400).json({
          success: false,
          message: "الرجاء اختيار صورة",
        });
      }

      const userId = req.user.id;
      const oldPhoto = req.user.photo;
      const photoPath = req.uploadedFile.path;

      // تحديث قاعدة البيانات
      await db.query("UPDATE users SET photo = ? WHERE id = ?", [
        photoPath,
        userId,
      ]);

      // حذف الصورة القديمة في الخلفية
      if (oldPhoto) {
        setTimeout(() => deleteOldPhoto(oldPhoto), 100);
      }

      const photoUrl = getImageUrl(req, photoPath);

      printBox("📸 PROFILE PHOTO UPDATED", colors.green, [
        `${colors.green}║ 👤 User: ${colors.gold}${req.user.name}${colors.reset}`,
        `${colors.green}║ 🔗 URL: ${colors.gold}${photoUrl}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم تحديث الصورة بنجاح",
        photo: photoUrl,
      });
    } catch (error) {
      if (req.uploadedFile?.path) deleteOldPhoto(req.uploadedFile.path);

      printBox("❌ ERROR UPDATING PHOTO", colors.red, [
        `${colors.red}║ ${error.message}${colors.reset}`,
      ]);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ حذف الصورة الشخصية
  // =====================================
  deletePhoto: async (req, res) => {
    try {
      const [users] = await db.query("SELECT photo FROM users WHERE id = ?", [
        req.user.id,
      ]);
      const oldPhoto = users[0]?.photo;

      if (!oldPhoto) {
        return res.status(400).json({
          success: false,
          message: "لا توجد صورة للحذف",
        });
      }

      await db.query("UPDATE users SET photo = NULL WHERE id = ?", [req.user.id]);

      setTimeout(() => deleteOldPhoto(oldPhoto), 100);

      printBox("🗑️ PROFILE PHOTO DELETED", colors.orange, [
        `${colors.orange}║ 👤 User: ${colors.gold}${req.user.name}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حذف الصورة",
      });
    } catch (error) {
      printBox("❌ ERROR DELETING PHOTO", colors.red, [
        `${colors.red}║ ${error.message}${colors.reset}`,
      ]);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ رفع البانر
  // =====================================
  updateBanner: async (req, res) => {
    try {
      if (!req.uploadedBanner) {
        return res.status(400).json({
          success: false,
          message: "من فضلك اختر صورة للبانر",
        });
      }

      const oldBanner = req.user.banner;
      const bannerPath = req.uploadedBanner.path;

      await db.query("UPDATE users SET banner = ? WHERE id = ?", [
        bannerPath,
        req.user.id,
      ]);

      if (oldBanner) {
        setTimeout(() => deleteOldPhoto(oldBanner), 100);
      }

      const bannerUrl = getImageUrl(req, bannerPath);

      printBox("🖼️ BANNER UPDATED", colors.green, [
        `${colors.green}║ 👤 User: ${colors.gold}${req.user.name}${colors.reset}`,
        `${colors.green}║ 🔗 URL: ${colors.gold}${bannerUrl}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم تحديث البانر بنجاح",
        banner: bannerUrl,
      });
    } catch (error) {
      if (req.uploadedBanner?.path) deleteOldPhoto(req.uploadedBanner.path);

      printBox("❌ ERROR UPDATING BANNER", colors.red, [
        `${colors.red}║ ${error.message}${colors.reset}`,
      ]);

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ حذف البانر
  // =====================================
  deleteBanner: async (req, res) => {
    try {
      const [users] = await db.query("SELECT banner FROM users WHERE id = ?", [
        req.user.id,
      ]);
      const oldBanner = users[0]?.banner;

      if (!oldBanner) {
        return res.status(400).json({
          success: false,
          message: "لا يوجد بانر للحذف",
        });
      }

      await db.query("UPDATE users SET banner = NULL WHERE id = ?", [
        req.user.id,
      ]);

      setTimeout(() => deleteOldPhoto(oldBanner), 100);

      printBox("🗑️ BANNER DELETED", colors.orange, [
        `${colors.orange}║ 👤 User: ${colors.gold}${req.user.name}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حذف البانر",
      });
    } catch (error) {
      printBox("❌ ERROR DELETING BANNER", colors.red, [
        `${colors.red}║ ${error.message}${colors.reset}`,
      ]);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ تحديث الملف الشخصي
  // =====================================
  updateProfile: async (req, res) => {
    try {
      const userId = req.user.id;
      const { name, email, phone, bio, age, country, city } = req.body;

      // التحقق من البيانات
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "الاسم مطلوب",
        });
      }

      // تحديث البيانات
      await db.query(
        `UPDATE users 
         SET name = ?, email = ?, phone = ?, bio = ?, age = ?, country = ?, city = ?
         WHERE id = ?`,
        [
          name,
          email || null,
          phone || null,
          bio || null,
          age || null,
          country || null,
          city || null,
          userId,
        ],
      );

      printBox("📝 PROFILE UPDATED", colors.green, [
        `${colors.green}║ 👤 User: ${colors.gold}${name}${colors.reset}`,
        `${colors.green}║ 🆔 ID: ${colors.gold}${userId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "تم تحديث الملف الشخصي بنجاح",
      });
    } catch (error) {
      console.error("❌ خطأ في تحديث الملف الشخصي:", error.message);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ تغيير كلمة المرور
  // =====================================
  changePassword: async (req, res) => {
    try {
      const { oldPassword, newPassword } = req.body;
      const userId = req.user.id;

      const [users] = await db.query("SELECT password FROM users WHERE id = ?", [userId]);

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المستخدم غير موجود",
        });
      }

      const isValid = await bcrypt.compare(oldPassword, users[0].password);

      if (!isValid) {
        return res.status(400).json({
          success: false,
          message: "كلمة المرور القديمة غير صحيحة",
        });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);

      printBox("🔐 PASSWORD CHANGED", colors.purple, [
        `${colors.purple}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم تغيير كلمة المرور",
      });
    } catch (error) {
      console.error("❌ خطأ في تغيير كلمة المرور:", error.message);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
};

module.exports = userController;