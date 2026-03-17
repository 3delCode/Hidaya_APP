// controllers/friendshipController.js
const db = require("../Config/db");
const { getImageUrl } = require("../middleware/uploadMiddleware");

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

const friendshipController = {
  // =====================================
  // ✅ إرسال طلب صداقة
  // =====================================
  sendRequest: async (req, res) => {
    try {
      const currentUserId = req.user.id;
      const targetUserId = parseInt(req.params.userId);

      if (isNaN(targetUserId)) {
        return res.status(400).json({
          success: false,
          message: "معرف المستخدم غير صالح",
        });
      }

      if (currentUserId === targetUserId) {
        return res.status(400).json({
          success: false,
          message: "لا يمكنك إضافة نفسك كصديق",
        });
      }

      const [users] = await db.query("SELECT id, name FROM users WHERE id = ?", [targetUserId]);

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المستخدم غير موجود",
        });
      }

      const [existing] = await db.query(
        `SELECT * FROM friendships 
         WHERE (user_id = ? AND friend_id = ?) 
            OR (user_id = ? AND friend_id = ?)`,
        [currentUserId, targetUserId, targetUserId, currentUserId],
      );

      if (existing.length > 0) {
        const friendship = existing[0];

        if (friendship.status === "accepted") {
          return res.status(400).json({
            success: false,
            message: "أنتما بالفعل أصدقاء",
          });
        }

        if (friendship.status === "pending") {
          return res.status(400).json({
            success: false,
            message: "طلب صداقة معلق بالفعل",
          });
        }

        if (friendship.status === "rejected") {
          await db.query(
            `UPDATE friendships 
             SET status = 'pending', action_user_id = ?, updated_at = NOW() 
             WHERE id = ?`,
            [currentUserId, friendship.id],
          );
        }
      } else {
        await db.query(
          `INSERT INTO friendships 
           (user_id, friend_id, status, action_user_id, created_at, updated_at) 
           VALUES (?, ?, 'pending', ?, NOW(), NOW())`,
          [currentUserId, targetUserId, currentUserId],
        );
      }

      printBox("🤝 FRIEND REQUEST", colors.green, [
        `${colors.green}║ 👤 FROM: ${colors.gold}${req.user.name}${colors.reset}`,
        `${colors.green}║ 👤 TO: ${colors.gold}${users[0].name}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم إرسال طلب الصداقة",
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ قبول طلب صداقة
  // =====================================
  acceptRequest: async (req, res) => {
    try {
      const currentUserId = req.user.id;
      const requesterId = parseInt(req.params.userId);

      const [result] = await db.query(
        `UPDATE friendships 
         SET status = 'accepted', action_user_id = ?, updated_at = NOW() 
         WHERE user_id = ? AND friend_id = ? AND status = 'pending'`,
        [currentUserId, requesterId, currentUserId],
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "لا يوجد طلب صداقة",
        });
      }

      const [friend] = await db.query(
        "SELECT id, name, photo FROM users WHERE id = ?",
        [requesterId],
      );

      printBox("✅ FRIEND REQUEST ACCEPTED", colors.green, [
        `${colors.green}║ 👤 ${req.user.name} 🤝 ${friend[0].name}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم قبول طلب الصداقة",
        friend: {
          id: friend[0].id,
          name: friend[0].name,
          photo: getImageUrl(req, friend[0].photo),
        },
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ رفض طلب صداقة
  // =====================================
  rejectRequest: async (req, res) => {
    try {
      const currentUserId = req.user.id;
      const requesterId = parseInt(req.params.userId);

      const [result] = await db.query(
        `UPDATE friendships 
         SET status = 'rejected', action_user_id = ?, updated_at = NOW() 
         WHERE user_id = ? AND friend_id = ? AND status = 'pending'`,
        [currentUserId, requesterId, currentUserId],
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "لا يوجد طلب صداقة",
        });
      }

      printBox("❌ FRIEND REQUEST REJECTED", colors.red, [
        `${colors.red}║ 👤 User ID: ${colors.gold}${requesterId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم رفض طلب الصداقة",
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ إلغاء طلب صداقة / حذف صديق
  // =====================================
  removeFriendship: async (req, res) => {
    try {
      const currentUserId = req.user.id;
      const otherUserId = parseInt(req.params.userId);

      const [result] = await db.query(
        `DELETE FROM friendships 
         WHERE (user_id = ? AND friend_id = ?) 
            OR (user_id = ? AND friend_id = ?)`,
        [currentUserId, otherUserId, otherUserId, currentUserId],
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "لا توجد علاقة صداقة",
        });
      }

      printBox("🗑️ FRIENDSHIP REMOVED", colors.orange, [
        `${colors.orange}║ 👤 User ID: ${colors.gold}${otherUserId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "✅ تم إزالة الصداقة",
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب قائمة الأصدقاء
  // =====================================
  getFriends: async (req, res) => {
    try {
      const userId = req.user.id;

      const [friends] = await db.query(
        `SELECT 
          u.id, u.name, u.photo, u.bio,
          f.created_at as friends_since
         FROM friendships f
         JOIN users u ON 
            (f.user_id = ? AND f.friend_id = u.id) OR 
            (f.friend_id = ? AND f.user_id = u.id)
         WHERE f.status = 'accepted'`,
        [userId, userId],
      );

      const friendsWithPhotos = friends.map((friend) => ({
        ...friend,
        photo: getImageUrl(req, friend.photo),
      }));

      printBox("👥 FRIENDS LIST", colors.blue, [
        `${colors.blue}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.blue}║ 📊 Total Friends: ${colors.gold}${friends.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: friends.length,
        friends: friendsWithPhotos,
      });
    } catch (error) {
      console.error("❌ خطأ في جلب الأصدقاء:", error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب طلبات الصداقة المعلقة
  // =====================================
  getPendingRequests: async (req, res) => {
    try {
      const userId = req.user.id;

      const [requests] = await db.query(
        `SELECT 
          u.id, u.name, u.photo,
          f.created_at as requested_at
         FROM friendships f
         JOIN users u ON f.user_id = u.id
         WHERE f.friend_id = ? AND f.status = 'pending'`,
        [userId],
      );

      const requestsWithPhotos = requests.map((req) => ({
        ...req,
        photo: getImageUrl(req, req.photo),
      }));

      printBox("📬 PENDING REQUESTS", colors.yellow, [
        `${colors.yellow}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.yellow}║ 📊 Total Requests: ${colors.gold}${requests.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: requests.length,
        requests: requestsWithPhotos,
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب طلبات الصداقة المرسلة
  // =====================================
  getSentRequests: async (req, res) => {
    try {
      const userId = req.user.id;

      const [sentRequests] = await db.query(
        `SELECT 
          u.id, u.name, u.photo,
          f.created_at as sent_at
         FROM friendships f
         JOIN users u ON f.friend_id = u.id
         WHERE f.user_id = ? AND f.status = 'pending'`,
        [userId],
      );

      const sentWithPhotos = sentRequests.map((req) => ({
        ...req,
        photo: getImageUrl(req, req.photo),
      }));

      printBox("📤 SENT REQUESTS", colors.purple, [
        `${colors.purple}║ 👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.purple}║ 📊 Total Sent: ${colors.gold}${sentRequests.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: sentRequests.length,
        sentRequests: sentWithPhotos,
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ البحث عن مستخدمين
  // =====================================
  searchUsers: async (req, res) => {
    try {
      const { query } = req.params;
      const currentUserId = req.user.id;

      if (!query || query.length < 2) {
        return res.json({
          success: true,
          users: [],
          message: "الرجاء إدخال حرفين على الأقل للبحث",
        });
      }

      console.log(`🔍 [FriendsAPI] بحث عن: "${query}"`);

      const cleanPhone = query.replace(/[\s\-]/g, "");

      const [users] = await db.query(
        `SELECT 
          u.id, 
          u.name, 
          u.photo, 
          u.bio, 
          u.phone
        FROM users u
        WHERE u.id != ? 
          AND (
            u.name LIKE ? OR 
            u.phone LIKE ? OR
            REPLACE(u.phone, ' ', '') LIKE ? OR
            REPLACE(u.phone, '-', '') LIKE ?
          )
        LIMIT 30`,
        [currentUserId, `%${query}%`, `%${query}%`, `%${cleanPhone}%`, `%${cleanPhone}%`],
      );

      const usersWithStatus = await Promise.all(
        users.map(async (user) => {
          const [friendship] = await db.query(
            `SELECT status, action_user_id 
             FROM friendships 
             WHERE (user_id = ? AND friend_id = ?) 
                OR (user_id = ? AND friend_id = ?)`,
            [currentUserId, user.id, user.id, currentUserId],
          );

          let friendship_status = "none";
          if (friendship.length > 0) {
            friendship_status = friendship[0].status;
          }

          return {
            ...user,
            photo: user.photo ? getImageUrl(req, user.photo) : null,
            friendship_status,
          };
        }),
      );

      printBox("🔍 SEARCH RESULTS", colors.cyan, [
        `${colors.cyan}║ 🔍 Query: ${colors.gold}${query}${colors.reset}`,
        `${colors.cyan}║ 📦 Results: ${colors.gold}${users.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        count: users.length,
        users: usersWithStatus,
      });
    } catch (error) {
      console.error("❌ [FriendsAPI] خطأ في البحث:", error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ التحقق من حالة الصداقة
  // =====================================
  getFriendshipStatus: async (req, res) => {
    try {
      const currentUserId = req.user.id;
      const otherUserId = parseInt(req.params.userId);

      const [friendship] = await db.query(
        `SELECT * FROM friendships 
         WHERE (user_id = ? AND friend_id = ?) 
            OR (user_id = ? AND friend_id = ?)`,
        [currentUserId, otherUserId, otherUserId, currentUserId],
      );

      let status = "none";
      if (friendship.length > 0) {
        status = friendship[0].status;
      }

      res.json({
        success: true,
        status,
      });
    } catch (error) {
      console.error("❌ خطأ:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = friendshipController;