// controllers/messageController.js
const db = require("../Config/db");
const path = require("path");
const fs = require("fs");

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
  reset: "\x1b[0m"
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

const messageController = {
  // =====================================
// ✅ جلب المحادثات بين مستخدمين
// =====================================
getConversation: async (req, res) => {
  try {
    const currentUserId = req.userId;
    const otherUserId = req.params.userId;

    console.log(`📥 جلب المحادثة بين ${currentUserId} و ${otherUserId}`);

    const [messages] = await db.query(
      `SELECT 
        id, 
        sender_id as sender, 
        receiver_id as receiver, 
        message as text, 
        media,
        file_name,
        file_size,
        file_type,
        message_type as type,
        created_at as timestamp,
        is_read,
        is_deleted,
        edited,
        edited_at
      FROM messages 
      WHERE (sender_id = ? AND receiver_id = ?) 
         OR (sender_id = ? AND receiver_id = ?)
      ORDER BY created_at ASC`,
      [currentUserId, otherUserId, otherUserId, currentUserId]
    );

    console.log(`📊 عدد الرسائل المسترجعة: ${messages.length}`);
    console.log(`📊 الرسائل:`, messages.map(m => ({ id: m.id, is_deleted: m.is_deleted, text: m.text })));

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const fixedMessages = messages.map(msg => {
      // ✅ أولاً: التحقق من الحذف
      if (msg.is_deleted === 1 || msg.is_deleted === true) {
        return {
          ...msg,
          text: '🚫 تم حذف الرسالة',
          media: null,
          file_name: null,
          file_size: null,
          file_type: null,
          isDeleted: true
        };
      }

      // إضافة الرابط الكامل للميديا
      if (msg.media && !msg.media.startsWith('http')) {
        msg.media = `${baseUrl}${msg.media}`;
      }

      // تحديد نوع العرض المناسب
      if (msg.type === 'image') {
        msg.displayType = 'image';
      } else if (msg.type === 'video') {
        msg.displayType = 'video';
      } else if (msg.type === 'audio') {
        msg.displayType = 'audio';
      } else if (msg.type === 'file') {
        if (msg.file_type?.startsWith('image/')) {
          msg.displayType = 'image';
          msg.type = 'image';
        } else if (msg.file_type?.startsWith('video/')) {
          msg.displayType = 'video';
          msg.type = 'video';
        } else if (msg.file_type?.startsWith('audio/')) {
          msg.displayType = 'audio';
          msg.type = 'audio';
        } else {
          msg.displayType = 'file';
        }
      }

      return msg;
    });

    // تحديث حالة القراءة للرسائل الواردة
    await db.query(
      `UPDATE messages 
       SET is_read = TRUE 
       WHERE receiver_id = ? AND sender_id = ? AND is_read = FALSE`,
      [currentUserId, otherUserId]
    );

    res.json({
      success: true,
      messages: fixedMessages
    });
  } catch (error) {
    console.error(`❌ [Messages] خطأ في جلب المحادثة:`, error);
    res.status(500).json({ success: false, message: error.message });
  }
},

  // =====================================
  // ✅ إرسال رسالة جديدة
  // =====================================
  sendMessage: async (req, res) => {
    try {
      const senderId = req.userId;
      const { receiverId, message } = req.body;

      if (!receiverId || !message?.trim()) {
        return res.status(400).json({
          success: false,
          message: "بيانات غير كاملة"
        });
      }

      const [result] = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, message, message_type) 
         VALUES (?, ?, ?, 'text')`,
        [senderId, receiverId, message]
      );

      const [savedMessage] = await db.query(
        `SELECT 
          id, 
          sender_id as sender, 
          receiver_id as receiver, 
          message as text, 
          message_type as type,
          created_at as timestamp,
          is_read
        FROM messages 
        WHERE id = ?`,
        [result.insertId]
      );

      printBox("📤 MESSAGE SENT", colors.green, [
        `${colors.green}║ 👤 From: ${colors.gold}${senderId}${colors.reset}`,
        `${colors.green}║ 👤 To: ${colors.gold}${receiverId}${colors.reset}`,
        `${colors.green}║ 💬 Message: ${colors.gold}${message.substring(0, 30)}${message.length > 30 ? '...' : ''}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: savedMessage[0]
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في إرسال الرسالة:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 📸 إرسال صورة
  // =====================================
  sendImage: async (req, res) => {
    try {
      const senderId = req.userId;
      const receiverId = req.params.receiverId;

      if (!req.uploadedFile) {
        return res.status(400).json({
          success: false,
          message: "الرجاء اختيار صورة"
        });
      }

      const mediaPath = req.uploadedFile.path;
      
      console.log("💾 حفظ الصورة في:", mediaPath);

      const [result] = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, message, message_type, media) 
         VALUES (?, ?, ?, 'image', ?)`,
        [senderId, receiverId, '📸 صورة', mediaPath]
      );

      const [savedMessage] = await db.query(
        `SELECT 
          id, 
          sender_id as sender, 
          receiver_id as receiver, 
          message as text, 
          media,
          message_type as type,
          created_at as timestamp,
          is_read
        FROM messages 
        WHERE id = ?`,
        [result.insertId]
      );

      const baseUrl = `${req.protocol}://${req.get('host')}`;
      savedMessage[0].fullUrl = `${baseUrl}${mediaPath}`;

      printBox("📸 IMAGE SENT", colors.blue, [
        `${colors.blue}║ 👤 From: ${colors.gold}${senderId}${colors.reset}`,
        `${colors.blue}║ 👤 To: ${colors.gold}${receiverId}${colors.reset}`,
        `${colors.blue}║ 🖼️ Image: ${colors.gold}${mediaPath.split('/').pop()}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: savedMessage[0]
      });
    } catch (error) {
      console.error(`❌ [Messages] خطأ في إرسال الصورة:`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 🎬 إرسال فيديو
  // =====================================
  sendVideo: async (req, res) => {
    try {
      const senderId = req.userId;
      const receiverId = req.params.receiverId;

      if (!req.uploadedFile) {
        return res.status(400).json({
          success: false,
          message: "الرجاء اختيار فيديو"
        });
      }

      const filename = req.uploadedFile.filename;
      const mediaPath = `/uploads/chat/videos/${filename}`;

      const [result] = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, message, message_type, media) 
         VALUES (?, ?, ?, 'video', ?)`,
        [senderId, receiverId, '🎬 فيديو', mediaPath]
      );

      const [savedMessage] = await db.query(
        `SELECT 
          id, 
          sender_id as sender, 
          receiver_id as receiver, 
          message as text, 
          media,
          message_type as type,
          created_at as timestamp,
          is_read
        FROM messages 
        WHERE id = ?`,
        [result.insertId]
      );

      const baseUrl = `${req.protocol}://${req.get('host')}`;
      savedMessage[0].fullUrl = `${baseUrl}${mediaPath}`;

      printBox("🎬 VIDEO SENT", colors.purple, [
        `${colors.purple}║ 👤 From: ${colors.gold}${senderId}${colors.reset}`,
        `${colors.purple}║ 👤 To: ${colors.gold}${receiverId}${colors.reset}`,
        `${colors.purple}║ 🎥 Video: ${colors.gold}${filename}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: savedMessage[0]
      });
    } catch (error) {
      console.error(`❌ [Messages] خطأ في إرسال الفيديو:`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 🎵 إرسال رسالة صوتية
  // =====================================
  sendAudio: async (req, res) => {
    try {
      const senderId = req.userId;
      const receiverId = req.params.receiverId;

      console.log("🎵 استقبال طلب إرسال صوت:", {
        senderId,
        receiverId,
        hasFile: !!req.uploadedFile,
        duration: req.body.duration
      });

      if (!req.uploadedFile) {
        return res.status(400).json({
          success: false,
          message: "الرجاء اختيار ملف صوتي"
        });
      }

      const filename = req.uploadedFile.filename;
      const mediaPath = `/uploads/chat/audio/${filename}`;
      const duration = req.body.duration || 0;

      const [result] = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, message, message_type, media) 
         VALUES (?, ?, ?, 'audio', ?)`,
        [senderId, receiverId, '🎵 رسالة صوتية', mediaPath]
      );

      const [savedMessage] = await db.query(
        `SELECT 
          id, 
          sender_id as sender, 
          receiver_id as receiver, 
          message as text, 
          media,
          message_type as type,
          created_at as timestamp,
          is_read
        FROM messages 
        WHERE id = ?`,
        [result.insertId]
      );

      const baseUrl = `${req.protocol}://${req.get('host')}`;
      savedMessage[0].fullUrl = `${baseUrl}${mediaPath}`;
      savedMessage[0].duration = parseInt(duration);

      printBox("🎵 AUDIO SENT", colors.yellow, [
        `${colors.yellow}║ 👤 From: ${colors.gold}${senderId}${colors.reset}`,
        `${colors.yellow}║ 👤 To: ${colors.gold}${receiverId}${colors.reset}`,
        `${colors.yellow}║ 🎵 Audio: ${colors.gold}${filename}${colors.reset}`,
        `${colors.yellow}║ ⏱️ Duration: ${colors.gold}${duration}s${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: savedMessage[0]
      });
    } catch (error) {
      console.error(`❌ [Messages] خطأ في إرسال الرسالة الصوتية:`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 📁 إرسال ملف
  // =====================================
  sendFile: async (req, res) => {
    try {
      const senderId = req.userId;
      const receiverId = req.params.receiverId;

      if (!req.uploadedFile) {
        return res.status(400).json({
          success: false,
          message: "الرجاء اختيار ملف"
        });
      }

      const mediaPath = req.uploadedFile.path;
      const fileName = req.uploadedFile.originalName;
      const fileSize = req.uploadedFile.size;
      const fileType = req.uploadedFile.mimetype;

      console.log("📁 استقبال ملف:", {
        fileName,
        fileSize,
        fileType,
        mediaPath
      });

      // تحديد نوع الملف بدقة
      let fileCategory = 'file';
      let messageType = 'file';

      if (fileType.startsWith('image/')) {
        fileCategory = 'image';
        messageType = 'image';
      } else if (fileType.startsWith('video/')) {
        fileCategory = 'video';
        messageType = 'video';
      } else if (fileType.startsWith('audio/')) {
        fileCategory = 'audio';
        messageType = 'audio';
      } else {
        fileCategory = 'document';
        messageType = 'file';
      }

      const [result] = await db.query(
        `INSERT INTO messages 
          (sender_id, receiver_id, message, message_type, media, file_name, file_size, file_type) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [senderId, receiverId, fileName, messageType, mediaPath, fileName, fileSize, fileType]
      );

      console.log("✅ تم حفظ الملف في قاعدة البيانات:", result.insertId);

      const [savedMessage] = await db.query(
        `SELECT 
          id, 
          sender_id as sender, 
          receiver_id as receiver, 
          message as text, 
          media,
          file_name,
          file_size,
          file_type,
          message_type as type,
          created_at as timestamp,
          is_read
        FROM messages 
        WHERE id = ?`,
        [result.insertId]
      );

      const baseUrl = `${req.protocol}://${req.get('host')}`;

      const messageData = {
        ...savedMessage[0],
        fullUrl: `${baseUrl}${mediaPath}`,
        displayType: fileCategory,
        fileCategory: fileCategory,
        fileName: fileName,
        fileSize: fileSize,
        fileType: fileType
      };

      printBox("📁 FILE SENT", colors.cyan, [
        `${colors.cyan}║ 👤 From: ${colors.gold}${senderId}${colors.reset}`,
        `${colors.cyan}║ 👤 To: ${colors.gold}${receiverId}${colors.reset}`,
        `${colors.cyan}║ 📄 File: ${colors.gold}${fileName}${colors.reset}`,
        `${colors.cyan}║ 📦 Size: ${colors.gold}${(fileSize / 1024).toFixed(2)} KB${colors.reset}`,
        `${colors.cyan}║ 🏷️ Type: ${colors.gold}${fileCategory}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: messageData
      });
    } catch (error) {
      console.error(`❌ [Messages] خطأ في إرسال الملف:`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 😊 إرسال إيموجي
  // =====================================
  sendEmoji: async (req, res) => {
    try {
      const senderId = req.userId;
      const { receiverId, emoji } = req.body;

      if (!receiverId || !emoji) {
        return res.status(400).json({
          success: false,
          message: "بيانات غير كاملة"
        });
      }

      const [result] = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, message, message_type, emoji) 
         VALUES (?, ?, ?, 'emoji', ?)`,
        [senderId, receiverId, emoji, emoji]
      );

      const [savedMessage] = await db.query(
        `SELECT 
          id, 
          sender_id as sender, 
          receiver_id as receiver, 
          message as text, 
          emoji,
          message_type as type,
          created_at as timestamp,
          is_read
        FROM messages 
        WHERE id = ?`,
        [result.insertId]
      );

      printBox("😊 EMOJI SENT", colors.gold, [
        `${colors.gold}║ 👤 From: ${colors.gold}${senderId}${colors.reset}`,
        `${colors.gold}║ 👤 To: ${colors.gold}${receiverId}${colors.reset}`,
        `${colors.gold}║ 😊 Emoji: ${colors.gold}${emoji}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: savedMessage[0]
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في إرسال الإيموجي:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

 // =====================================
// 🗑️ حذف رسالة
// =====================================
deleteMessage: async (req, res) => {
  try {
    const userId = req.userId;
    const messageId = req.params.messageId;

    console.log(`🗑️ محاولة حذف رسالة ${messageId} من قبل المستخدم ${userId}`);

    const [message] = await db.query(
      `SELECT * FROM messages WHERE id = ? AND sender_id = ?`,
      [messageId, userId]
    );

    if (message.length === 0) {
      return res.status(404).json({
        success: false,
        message: "الرسالة غير موجودة أو لا تملك صلاحية حذفها"
      });
    }

    const messageData = message[0];

    // حذف الملف إذا كان موجود
    if (messageData.media) {
      let filePath = messageData.media;
      if (filePath.startsWith('http')) {
        try {
          const url = new URL(filePath);
          filePath = url.pathname;
        } catch (e) {}
      }

      const fullPath = path.join(__dirname, "..", filePath);
      try {
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
          console.log(`✅ تم حذف الملف: ${fullPath}`);
        }
      } catch (fileError) {
        console.error("❌ خطأ في حذف الملف:", fileError);
      }
    }

    // ✅ تحديث is_deleted = 1
    await db.query(
      `UPDATE messages 
       SET message = '🚫 تم حذف الرسالة', 
           media = NULL, 
           file_name = NULL, 
           file_size = NULL, 
           file_type = NULL,
           is_deleted = 1 
       WHERE id = ?`,
      [messageId]
    );

    printBox("🗑️ MESSAGE DELETED", colors.red, [
      `${colors.red}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
      `${colors.red}║ 🆔 Message ID: ${colors.gold}${messageId}${colors.reset}`,
    ]);

    res.json({
      success: true,
      message: "تم حذف الرسالة بنجاح",
      messageId: messageId
    });

  } catch (error) {
    console.error(`❌ [Messages] خطأ في حذف الرسالة:`, error);
    res.status(500).json({ success: false, message: error.message });
  }
},

  // =====================================
  // ✏️ تعديل رسالة
  // =====================================
  editMessage: async (req, res) => {
    try {
      const userId = req.userId;
      const messageId = req.params.messageId;
      const { newText } = req.body;

      console.log(`✏️ محاولة تعديل رسالة ${messageId} من قبل المستخدم ${userId}`);

      if (!newText || !newText.trim()) {
        return res.status(400).json({
          success: false,
          message: "النص الجديد مطلوب"
        });
      }

      const [message] = await db.query(
        `SELECT * FROM messages WHERE id = ? AND sender_id = ? AND message_type = 'text'`,
        [messageId, userId]
      );

      if (message.length === 0) {
        return res.status(404).json({
          success: false,
          message: "الرسالة غير موجودة أو لا تملك صلاحية تعديلها"
        });
      }

      await db.query(
        `UPDATE messages 
         SET message = ?, edited = TRUE, edited_at = NOW() 
         WHERE id = ?`,
        [newText, messageId]
      );

      printBox("✏️ MESSAGE EDITED", colors.yellow, [
        `${colors.yellow}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.yellow}║ 🆔 Message ID: ${colors.gold}${messageId}${colors.reset}`,
        `${colors.yellow}║ 📝 New text: ${colors.gold}${newText.substring(0, 30)}${newText.length > 30 ? '...' : ''}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "تم تعديل الرسالة بنجاح",
        messageId: messageId,
        newText: newText
      });

    } catch (error) {
      console.error(`❌ [Messages] خطأ في تعديل الرسالة:`, error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب قائمة المحادثات الأخيرة
  // =====================================
  getRecentConversations: async (req, res) => {
    try {
      const userId = req.userId;

      const [conversations] = await db.query(
        `SELECT 
          u.id, 
          u.name, 
          u.photo,
          u.role,
          (SELECT message FROM messages 
           WHERE (sender_id = u.id AND receiver_id = ?) 
              OR (sender_id = ? AND receiver_id = u.id)
           ORDER BY created_at DESC LIMIT 1) as last_message,
          (SELECT created_at FROM messages 
           WHERE (sender_id = u.id AND receiver_id = ?) 
              OR (sender_id = ? AND receiver_id = u.id)
           ORDER BY created_at DESC LIMIT 1) as last_message_time,
          (SELECT COUNT(*) FROM messages 
           WHERE sender_id = u.id AND receiver_id = ? AND is_read = FALSE) as unread_count
        FROM users u
        WHERE u.id IN (
          SELECT DISTINCT 
            CASE 
              WHEN sender_id = ? THEN receiver_id 
              ELSE sender_id 
            END
          FROM messages
          WHERE sender_id = ? OR receiver_id = ?
        )`,
        [userId, userId, userId, userId, userId, userId, userId, userId]
      );

      const conversationsWithPhotos = conversations.map(conv => ({
        ...conv,
        photo: conv.photo ? `${req.protocol}://${req.get('host')}${conv.photo}` : null
      }));

      printBox("📋 RECENT CONVERSATIONS", colors.purple, [
        `${colors.purple}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.purple}║ 💬 Total: ${colors.gold}${conversations.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        conversations: conversationsWithPhotos
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في جلب المحادثات:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ جلب عدد الرسائل غير المقروءة
  // =====================================
  getUnreadCount: async (req, res) => {
    try {
      const userId = req.userId;

      const [result] = await db.query(
        `SELECT COUNT(*) as count 
         FROM messages 
         WHERE receiver_id = ? AND is_read = FALSE`,
        [userId]
      );

      printBox("🔔 UNREAD COUNT", colors.cyan, [
        `${colors.cyan}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.cyan}║ 🔢 Count: ${colors.gold}${result[0].count}${colors.reset}`,
      ]);

      res.json({
        success: true,
        unreadCount: result[0].count
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في جلب عدد الرسائل:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // ✅ تحديث حالة القراءة
  // =====================================
  markAsRead: async (req, res) => {
    try {
      const userId = req.userId;
      const { senderId } = req.params;

      await db.query(
        `UPDATE messages 
         SET is_read = TRUE 
         WHERE receiver_id = ? AND sender_id = ? AND is_read = FALSE`,
        [userId, senderId]
      );

      printBox("👁️ MARKED AS READ", colors.green, [
        `${colors.green}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.green}║ 👤 Sender: ${colors.gold}${senderId}${colors.reset}`,
      ]);

      res.json({
        success: true,
        message: "تم تحديث حالة القراءة"
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في تحديث القراءة:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 🔔 جلب الإشعارات
  // =====================================
  getNotifications: async (req, res) => {
    try {
      const userId = req.userId;

      const [notifications] = await db.query(
        `SELECT 
          m.id,
          m.sender_id,
          u.name as sender_name,
          u.photo as sender_photo,
          m.message,
          m.message_type,
          m.created_at,
          m.is_read
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        WHERE m.receiver_id = ? AND m.is_read = FALSE
        ORDER BY m.created_at DESC
        LIMIT 20`,
        [userId]
      );

      const notificationsWithPhotos = notifications.map(n => ({
        ...n,
        sender_photo: n.sender_photo ? `${req.protocol}://${req.get('host')}${n.sender_photo}` : null
      }));

      printBox("🔔 NOTIFICATIONS", colors.yellow, [
        `${colors.yellow}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.yellow}║ 🔢 Count: ${colors.gold}${notifications.length}${colors.reset}`,
      ]);

      res.json({
        success: true,
        notifications: notificationsWithPhotos
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في جلب الإشعارات:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 👁️ تحديث قراءة رسالة محددة
  // =====================================
  markMessageAsRead: async (req, res) => {
    try {
      const userId = req.userId;
      const { messageId } = req.params;

      await db.query(
        `UPDATE messages 
         SET is_read = TRUE, read_at = NOW()
         WHERE id = ? AND receiver_id = ?`,
        [messageId, userId]
      );

      res.json({
        success: true,
        message: "تم تحديث حالة القراءة"
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في تحديث القراءة:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // =====================================
  // 👁️ تحديث قراءة كل رسائل مستخدم
  // =====================================
  markAllMessagesAsRead: async (req, res) => {
    try {
      const userId = req.userId;
      const { senderId } = req.params;

      await db.query(
        `UPDATE messages 
         SET is_read = TRUE, read_at = NOW()
         WHERE receiver_id = ? AND sender_id = ? AND is_read = FALSE`,
        [userId, senderId]
      );

      res.json({
        success: true,
        message: "تم تحديث كل الرسائل"
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Messages] خطأ في تحديث كل الرسائل:${colors.reset}`, error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = messageController;