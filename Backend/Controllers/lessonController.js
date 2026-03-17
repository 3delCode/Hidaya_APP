// controllers/lessonController.js
const db = require("../Config/db");

// =====================================
// 🎨 CONSOLE COLORS
// =====================================
const colors = {
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  purple: "\x1b[35m",
  cyan: "\x1b[36m",
  gold: "\x1b[38;5;214m",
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

const lessonController = {
  // =====================================
  // ✅ جلب كل الدروس
  // =====================================
  getAllLessons: async (req, res) => {
    try {
      const { category, level, search, page = 1, limit = 12 } = req.query;
      const offset = (page - 1) * limit;

      let query = `
        SELECT l.*, 
               c.name as category_name, 
               c.icon as category_icon,
               t.name as teacher_name, 
               t.photo as teacher_photo,
               (SELECT COUNT(*) FROM lesson_comments WHERE lesson_id = l.id) as comments_count
        FROM lessons l
        LEFT JOIN lesson_categories c ON l.category_id = c.id
        LEFT JOIN teachers t ON l.teacher_id = t.id
        WHERE l.status = 'published'
      `;
      const params = [];

      if (category) {
        query += " AND l.category_id = ?";
        params.push(category);
      }
      if (level) {
        query += " AND l.level = ?";
        params.push(level);
      }
      if (search) {
        query += " AND (l.title LIKE ? OR l.description LIKE ?)";
        params.push(`%${search}%`, `%${search}%`);
      }

      const [countResult] = await db.query(
        `SELECT COUNT(*) as total FROM lessons WHERE status = 'published'`,
      );
      const total = countResult[0].total;

      query += " ORDER BY l.created_at DESC LIMIT ? OFFSET ?";
      params.push(parseInt(limit), parseInt(offset));

      const [lessons] = await db.query(query, params);

      // تجهيز روابط الصور
      lessons.forEach((lesson) => {
        if (lesson.thumbnail) {
          lesson.thumbnail = `${req.protocol}://${req.get("host")}${lesson.thumbnail}`;
        }
        if (lesson.teacher_photo) {
          lesson.teacher_photo = `${req.protocol}://${req.get("host")}${lesson.teacher_photo}`;
        }
      });

      printBox("📚 LESSONS FETCHED", colors.green, [
        `${colors.green}║ 📊 Total: ${colors.gold}${lessons.length}${colors.reset}`,
        `${colors.green}║ 📄 Page: ${colors.gold}${page}/${Math.ceil(total / limit)}${colors.reset}`,
      ]);

      res.json({
        success: true,
        lessons,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب درس معين
  // =====================================
  getLessonById: async (req, res) => {
    try {
      const { id } = req.params;

      const [lessons] = await db.query(
        `SELECT l.*, 
                c.name as category_name, 
                c.icon as category_icon,
                t.name as teacher_name, 
                t.bio as teacher_bio, 
                t.photo as teacher_photo,
                t.specialization
         FROM lessons l
         LEFT JOIN lesson_categories c ON l.category_id = c.id
         LEFT JOIN teachers t ON l.teacher_id = t.id
         WHERE l.id = ? AND l.status = 'published'`,
        [id],
      );

      if (lessons.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "الدرس غير موجود" });
      }

      // زيادة عدد المشاهدات
      await db.query(
        "UPDATE lessons SET views_count = views_count + 1 WHERE id = ?",
        [id],
      );

      // جلب التعليقات
      const [comments] = await db.query(
        `SELECT c.*, u.name as user_name, u.photo as user_photo
         FROM lesson_comments c
         JOIN users u ON c.user_id = u.id
         WHERE c.lesson_id = ?
         ORDER BY c.created_at DESC
         LIMIT 20`,
        [id],
      );

      // جلب دروس مقترحة
      const [suggested] = await db.query(
        `SELECT l.id, l.title, l.thumbnail, l.duration, l.level,
                t.name as teacher_name
         FROM lessons l
         LEFT JOIN teachers t ON l.teacher_id = t.id
         WHERE l.category_id = ? AND l.id != ? AND l.status = 'published'
         LIMIT 5`,
        [lessons[0].category_id, id],
      );

      const lesson = lessons[0];
      if (lesson.thumbnail) {
        lesson.thumbnail = `${req.protocol}://${req.get("host")}${lesson.thumbnail}`;
      }
      if (lesson.teacher_photo) {
        lesson.teacher_photo = `${req.protocol}://${req.get("host")}${lesson.teacher_photo}`;
      }

      // هل المستخدم عامل لايك؟
      let liked = false;
      let favorited = false;
      let progress = null;

      if (req.userId) {
        const [likeCheck] = await db.query(
          "SELECT id FROM lesson_likes WHERE lesson_id = ? AND user_id = ?",
          [id, req.userId],
        );
        liked = likeCheck.length > 0;

        const [favCheck] = await db.query(
          "SELECT * FROM lesson_favorites WHERE user_id = ? AND lesson_id = ?",
          [req.userId, id],
        );
        favorited = favCheck.length > 0;

        const [progressCheck] = await db.query(
          "SELECT watched_seconds, completed FROM lesson_progress WHERE user_id = ? AND lesson_id = ?",
          [req.userId, id],
        );
        progress = progressCheck[0] || null;
      }

      printBox("📖 LESSON FETCHED", colors.blue, [
        `${colors.blue}║ 📌 Title: ${colors.gold}${lesson.title}${colors.reset}`,
        `${colors.blue}║ 👨‍🏫 Teacher: ${colors.gold}${lesson.teacher_name || "غير محدد"}${colors.reset}`,
        `${colors.blue}║ 👁️ Views: ${colors.gold}${lesson.views_count}${colors.reset}`,
      ]);

      res.json({
        success: true,
        lesson,
        comments,
        suggested,
        userInteraction: { liked, favorited, progress },
      });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ إعجاب/إلغاء إعجاب
  // =====================================
  toggleLike: async (req, res) => {
    try {
      const lessonId = req.params.id;
      const userId = req.userId;

      const [lesson] = await db.query("SELECT id FROM lessons WHERE id = ?", [
        lessonId,
      ]);
      if (lesson.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "الدرس غير موجود" });
      }

      const [existing] = await db.query(
        "SELECT id FROM lesson_likes WHERE lesson_id = ? AND user_id = ?",
        [lessonId, userId],
      );

      if (existing.length > 0) {
        await db.query(
          "DELETE FROM lesson_likes WHERE lesson_id = ? AND user_id = ?",
          [lessonId, userId],
        );
        await db.query(
          "UPDATE lessons SET likes_count = likes_count - 1 WHERE id = ?",
          [lessonId],
        );

        const [result] = await db.query(
          "SELECT likes_count FROM lessons WHERE id = ?",
          [lessonId],
        );

        printBox("💔 LIKE REMOVED", colors.yellow, [
          `${colors.yellow}║ 📚 Lesson ID: ${colors.gold}${lessonId}${colors.reset}`,
          `${colors.yellow}║ ❤️ New Count: ${colors.gold}${result[0].likes_count}${colors.reset}`,
        ]);

        res.json({
          success: true,
          liked: false,
          likesCount: result[0].likes_count,
        });
      } else {
        await db.query(
          "INSERT INTO lesson_likes (lesson_id, user_id) VALUES (?, ?)",
          [lessonId, userId],
        );
        await db.query(
          "UPDATE lessons SET likes_count = likes_count + 1 WHERE id = ?",
          [lessonId],
        );

        const [result] = await db.query(
          "SELECT likes_count FROM lessons WHERE id = ?",
          [lessonId],
        );

        printBox("❤️ LIKE ADDED", colors.green, [
          `${colors.green}║ 📚 Lesson ID: ${colors.gold}${lessonId}${colors.reset}`,
          `${colors.green}║ ❤️ New Count: ${colors.gold}${result[0].likes_count}${colors.reset}`,
        ]);

        res.json({
          success: true,
          liked: true,
          likesCount: result[0].likes_count,
        });
      }
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ إضافة تعليق
  // =====================================
  addComment: async (req, res) => {
    try {
      const lessonId = req.params.id;
      const userId = req.userId;
      const { comment } = req.body;

      if (!comment?.trim()) {
        return res
          .status(400)
          .json({ success: false, message: "التعليق مطلوب" });
      }

      const [lesson] = await db.query("SELECT id FROM lessons WHERE id = ?", [
        lessonId,
      ]);
      if (lesson.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "الدرس غير موجود" });
      }

      const [result] = await db.query(
        "INSERT INTO lesson_comments (lesson_id, user_id, comment) VALUES (?, ?, ?)",
        [lessonId, userId, comment],
      );

      const [newComment] = await db.query(
        `SELECT c.*, u.name as user_name, u.photo as user_photo
         FROM lesson_comments c
         JOIN users u ON c.user_id = u.id
         WHERE c.id = ?`,
        [result.insertId],
      );

      if (newComment[0].user_photo) {
        newComment[0].user_photo = `${req.protocol}://${req.get("host")}${newComment[0].user_photo}`;
      }

      printBox("💬 COMMENT ADDED", colors.purple, [
        `${colors.purple}║ 📚 Lesson ID: ${colors.gold}${lessonId}${colors.reset}`,
        `${colors.purple}║ 👤 User: ${colors.gold}${newComment[0].user_name}${colors.reset}`,
      ]);

      res.json({
        success: true,
        comment: newComment[0],
      });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ حفظ في المفضلة
  // =====================================
  toggleFavorite: async (req, res) => {
    try {
      const lessonId = req.params.id;
      const userId = req.userId;

      const [lesson] = await db.query("SELECT id FROM lessons WHERE id = ?", [
        lessonId,
      ]);
      if (lesson.length === 0) {
        return res
          .status(404)
          .json({ success: false, message: "الدرس غير موجود" });
      }

      const [existing] = await db.query(
        "SELECT * FROM lesson_favorites WHERE user_id = ? AND lesson_id = ?",
        [userId, lessonId],
      );

      if (existing.length > 0) {
        await db.query(
          "DELETE FROM lesson_favorites WHERE user_id = ? AND lesson_id = ?",
          [userId, lessonId],
        );
        printBox("⭐ FAVORITE REMOVED", colors.yellow, [
          `${colors.yellow}║ 📚 Lesson ID: ${colors.gold}${lessonId}${colors.reset}`,
        ]);
        res.json({ success: true, favorited: false });
      } else {
        await db.query(
          "INSERT INTO lesson_favorites (user_id, lesson_id) VALUES (?, ?)",
          [userId, lessonId],
        );
        printBox("⭐ FAVORITE ADDED", colors.green, [
          `${colors.green}║ 📚 Lesson ID: ${colors.gold}${lessonId}${colors.reset}`,
        ]);
        res.json({ success: true, favorited: true });
      }
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ حفظ تقدم المشاهدة
  // =====================================
  saveProgress: async (req, res) => {
    try {
      const lessonId = req.params.id;
      const userId = req.userId;
      const { watchedSeconds, completed } = req.body;

      await db.query(
        `INSERT INTO lesson_progress (user_id, lesson_id, watched_seconds, completed, last_watched)
         VALUES (?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
         watched_seconds = VALUES(watched_seconds),
         completed = VALUES(completed),
         last_watched = NOW()`,
        [userId, lessonId, watchedSeconds, completed || false],
      );

      res.json({ success: true });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب التصنيفات
  // =====================================
  getCategories: async (req, res) => {
    try {
      const [categories] = await db.query(
        `SELECT c.*, 
                (SELECT COUNT(*) FROM lessons WHERE category_id = c.id AND status = 'published') as lessons_count
         FROM lesson_categories c
         ORDER BY c.sort_order ASC`,
      );

      res.json({ success: true, categories });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب المعلمين
  // =====================================
  getTeachers: async (req, res) => {
    try {
      const [teachers] = await db.query(
        `SELECT t.*, 
                (SELECT COUNT(*) FROM lessons WHERE teacher_id = t.id AND status = 'published') as lessons_count
         FROM teachers t
         ORDER BY t.name ASC`,
      );

      teachers.forEach((teacher) => {
        if (teacher.photo) {
          teacher.photo = `${req.protocol}://${req.get("host")}${teacher.photo}`;
        }
      });

      res.json({ success: true, teachers });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب المفضلة
  // =====================================
  getFavorites: async (req, res) => {
    try {
      const userId = req.userId;

      const [favorites] = await db.query(
        `SELECT l.*, t.name as teacher_name
         FROM lesson_favorites f
         JOIN lessons l ON f.lesson_id = l.id
         LEFT JOIN teachers t ON l.teacher_id = t.id
         WHERE f.user_id = ? AND l.status = 'published'
         ORDER BY f.created_at DESC`,
        [userId],
      );

      favorites.forEach((lesson) => {
        if (lesson.thumbnail) {
          lesson.thumbnail = `${req.protocol}://${req.get("host")}${lesson.thumbnail}`;
        }
      });

      res.json({ success: true, favorites });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب تقدم المشاهدة
  // =====================================
  getProgress: async (req, res) => {
    try {
      const userId = req.userId;

      const [progress] = await db.query(
        `SELECT p.*, l.title, l.thumbnail, l.duration
         FROM lesson_progress p
         JOIN lessons l ON p.lesson_id = l.id
         WHERE p.user_id = ?
         ORDER BY p.last_watched DESC
         LIMIT 20`,
        [userId],
      );

      progress.forEach((item) => {
        if (item.thumbnail) {
          item.thumbnail = `${req.protocol}://${req.get("host")}${item.thumbnail}`;
        }
      });

      res.json({ success: true, progress });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },
  // في lessonController.js أضف هذه الدالة
  getTeacherLessons: async (req, res) => {
    try {
      const { teacherId } = req.params;

      const [lessons] = await db.query(
        `SELECT l.*, c.name as category_name
       FROM lessons l
       LEFT JOIN lesson_categories c ON l.category_id = c.id
       WHERE l.teacher_id = ? AND l.status = 'published'
       ORDER BY l.created_at DESC`,
        [teacherId],
      );

      // تجهيز روابط الصور
      lessons.forEach((lesson) => {
        if (lesson.thumbnail) {
          lesson.thumbnail = `${req.protocol}://${req.get("host")}${lesson.thumbnail}`;
        }
      });

      printBox("👨‍🏫 TEACHER LESSONS FETCHED", colors.blue, [
        `${colors.blue}║ 👤 Teacher ID: ${colors.gold}${teacherId}${colors.reset}`,
        `${colors.blue}║ 📚 Total Lessons: ${colors.gold}${lessons.length}${colors.reset}`,
      ]);

      res.json({ success: true, lessons });
    } catch (error) {
      console.error(
        `${colors.red}❌ [Lessons] خطأ:${colors.reset}`,
        error.message,
      );
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

module.exports = lessonController;
