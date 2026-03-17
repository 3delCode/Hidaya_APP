// controllers/adminController.js
const db = require("../Config/db");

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

const adminController = {
  // =====================================
  // ✅ إحصائيات لوحة التحكم
  // =====================================
  getStats: async (req, res) => {
    try {
      console.log(`${colors.blue}📊 جلب إحصائيات لوحة التحكم...${colors.reset}`);

      const [totalUsers] = await db.query("SELECT COUNT(*) as count FROM users");
      const [activeUsers] = await db.query("SELECT COUNT(*) as count FROM users WHERE status = 'active'");
      const [totalPosts] = await db.query("SELECT COUNT(*) as count FROM posts");
      const [totalComments] = await db.query("SELECT COUNT(*) as count FROM post_comments");
      const [reportedPosts] = await db.query("SELECT COUNT(*) as count FROM posts WHERE reported = 1");

      printBox("📊 ADMIN STATS", colors.green, [
        `${colors.green}║ 👥 Total Users: ${colors.gold}${totalUsers[0].count}${colors.reset}`,
        `${colors.green}║ ✅ Active Users: ${colors.gold}${activeUsers[0].count}${colors.reset}`,
        `${colors.green}║ 📝 Total Posts: ${colors.gold}${totalPosts[0].count}${colors.reset}`,
        `${colors.green}║ 💬 Total Comments: ${colors.gold}${totalComments[0].count}${colors.reset}`,
        `${colors.green}║ ⚠️ Reported Posts: ${colors.gold}${reportedPosts[0].count}${colors.reset}`,
      ]);

      res.json({
        success: true,
        totalUsers: totalUsers[0].count,
        activeUsers: activeUsers[0].count,
        totalPosts: totalPosts[0].count,
        totalComments: totalComments[0].count,
        reportedPosts: reportedPosts[0].count
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب جميع المستخدمين
  // =====================================
  getUsers: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const offset = (page - 1) * limit;

      const [users] = await db.query(
        `SELECT 
          u.id, u.name, u.email, u.phone, u.role, u.status, u.photo, u.created_at,
          (SELECT COUNT(*) FROM posts WHERE user_id = u.id) as posts_count,
          (SELECT MAX(created_at) FROM user_activity WHERE user_id = u.id) as last_active
        FROM users u
        ORDER BY u.created_at DESC
        LIMIT ? OFFSET ?`,
        [limit, offset]
      );

      const [total] = await db.query("SELECT COUNT(*) as count FROM users");

      printBox("👥 ADMIN USERS FETCHED", colors.blue, [
        `${colors.blue}║ 📊 Total Users: ${colors.gold}${total[0].count}${colors.reset}`,
        `${colors.blue}║ 📄 Page: ${colors.gold}${page}/${Math.ceil(total[0].count / limit)}${colors.reset}`,
        `${colors.blue}║ 👤 Showing: ${colors.gold}${users.length} users${colors.reset}`,
      ]);

      res.json({
        success: true,
        users,
        total: total[0].count,
        page,
        totalPages: Math.ceil(total[0].count / limit)
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ تحديث دور المستخدم
  // =====================================
  updateUserRole: async (req, res) => {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      if (!["user", "moderator", "admin"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "دور غير صالح"
        });
      }

      await db.query("UPDATE users SET role = ? WHERE id = ?", [role, userId]);

      printBox("👑 USER ROLE UPDATED", colors.purple, [
        `${colors.purple}║ 🆔 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.purple}║ 🔄 New Role: ${colors.gold}${role}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم تحديث دور المستخدم"
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ تحديث حالة المستخدم
  // =====================================
  updateUserStatus: async (req, res) => {
    try {
      const { userId } = req.params;
      const { status } = req.body;

      if (!["active", "inactive", "banned"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "حالة غير صالحة"
        });
      }

      await db.query("UPDATE users SET status = ? WHERE id = ?", [status, userId]);

      printBox("🔄 USER STATUS UPDATED", colors.yellow, [
        `${colors.yellow}║ 🆔 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.yellow}║ 🔄 New Status: ${colors.gold}${status}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم تحديث حالة المستخدم"
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ حذف مستخدم
  // =====================================
  deleteUser: async (req, res) => {
    try {
      const { userId } = req.params;

      // حذف بيانات المستخدم
      await db.query("DELETE FROM posts WHERE user_id = ?", [userId]);
      await db.query("DELETE FROM post_comments WHERE user_id = ?", [userId]);
      await db.query("DELETE FROM post_likes WHERE user_id = ?", [userId]);
      await db.query("DELETE FROM friendships WHERE user_id = ? OR friend_id = ?", [userId, userId]);
      await db.query("DELETE FROM users WHERE id = ?", [userId]);

      printBox("🗑️ USER DELETED", colors.red, [
        `${colors.red}║ 🆔 User ID: ${colors.gold}${userId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حذف المستخدم"
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب جميع المنشورات
  // =====================================
  getPosts: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const offset = (page - 1) * limit;

      const [posts] = await db.query(
        `SELECT 
          p.*, u.name as user_name,
          (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?`,
        [limit, offset]
      );

      const [total] = await db.query("SELECT COUNT(*) as count FROM posts");

      printBox("📝 ADMIN POSTS FETCHED", colors.blue, [
        `${colors.blue}║ 📊 Total Posts: ${colors.gold}${total[0].count}${colors.reset}`,
        `${colors.blue}║ 📄 Page: ${colors.gold}${page}/${Math.ceil(total[0].count / limit)}${colors.reset}`,
        `${colors.blue}║ 📝 Showing: ${colors.gold}${posts.length} posts${colors.reset}`,
      ]);

      res.json({
        success: true,
        posts,
        total: total[0].count
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ حذف منشور
  // =====================================
  deletePost: async (req, res) => {
    try {
      const { postId } = req.params;

      await db.query("DELETE FROM post_comments WHERE post_id = ?", [postId]);
      await db.query("DELETE FROM post_likes WHERE post_id = ?", [postId]);
      await db.query("DELETE FROM posts WHERE id = ?", [postId]);

      printBox("🗑️ POST DELETED", colors.red, [
        `${colors.red}║ 🆔 Post ID: ${colors.gold}${postId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم حذف المنشور"
      });
    } catch (error) {
      console.error(`${colors.red}❌ خطأ:${colors.reset}`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = adminController;