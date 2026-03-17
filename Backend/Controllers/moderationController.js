// controllers/moderationController.js
const db = require("../Config/db");
const moderationService = require('../Services/moderationService');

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

const moderationController = {
    // =====================================
    // ✅ جلب قائمة المنشورات للمراجعة
    // =====================================
    getQueue: async (req, res) => {
        try {
            // التحقق من الصلاحية
            if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
                printBox("🔒 UNATHORIZED ACCESS", colors.red, [
                    `${colors.red}║ 👤 User: ${colors.gold}${req.user.name} (${req.user.role})${colors.reset}`,
                    `${colors.red}║ 🚫 Required: admin or moderator${colors.reset}`,
                ]);
                return res.status(403).json({
                    success: false,
                    message: "غير مصرح"
                });
            }

            const [queue] = await db.query(
                `SELECT 
                    q.*, 
                    p.content, 
                    p.media, 
                    p.type, 
                    p.created_at as post_created,
                    u.name as user_name, 
                    u.id as user_id,
                    u.photo as user_photo
                 FROM moderation_queue q
                 JOIN posts p ON q.post_id = p.id
                 JOIN users u ON p.user_id = u.id
                 WHERE q.status = 'pending'
                 ORDER BY q.risk_score DESC, q.created_at ASC`,
                []
            );

            printBox("📋 MODERATION QUEUE", colors.blue, [
                `${colors.blue}║ 📊 Total pending: ${colors.gold}${queue.length}${colors.reset}`,
                `${colors.blue}║ 👤 Reviewer: ${colors.gold}${req.user.name}${colors.reset}`,
            ]);

            res.json({
                success: true,
                queue
            });
        } catch (error) {
            console.error(`${colors.red}❌ [Moderation] خطأ في جلب القائمة:${colors.reset}`, error.message);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // =====================================
    // ✅ مراجعة منشور
    // =====================================
    reviewPost: async (req, res) => {
        try {
            // التحقق من الصلاحية
            if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
                return res.status(403).json({
                    success: false,
                    message: "غير مصرح"
                });
            }

            const { postId } = req.params;
            const { approved, notes } = req.body;

            // جلب معلومات المنشور
            const [posts] = await db.query(
                `SELECT p.*, u.name as user_name 
                 FROM posts p
                 JOIN users u ON p.user_id = u.id
                 WHERE p.id = ?`,
                [postId]
            );

            if (posts.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "المنشور غير موجود"
                });
            }

            const post = posts[0];

            // تحديث حالة المنشور
            await db.query(
                `UPDATE posts SET status = ? WHERE id = ?`,
                [approved ? 'active' : 'hidden', postId]
            );

            // تحديث الـ queue
            await db.query(
                `UPDATE moderation_queue 
                 SET status = ?, reviewed_by = ?, reviewed_at = NOW() 
                 WHERE post_id = ?`,
                [approved ? 'approved' : 'rejected', req.user.id, postId]
            );

            // إضافة ملاحظات
            if (notes) {
                await db.query(
                    `INSERT INTO moderation_notes (post_id, reviewer_id, notes)
                     VALUES (?, ?, ?)`,
                    [postId, req.user.id, notes]
                );
            }

            // إرسال إشعار للمستخدم
            await db.query(
                `INSERT INTO notifications (user_id, type, title, message)
                 VALUES (?, 'moderation', ?, ?)`,
                [
                    post.user_id,
                    approved ? '✅ تم قبول منشورك' : '❌ تم رفض منشورك',
                    approved 
                        ? `تمت الموافقة على منشورك بعد المراجعة`
                        : `تم رفض منشورك لعدم مطابقته للسياسات. ${notes ? `السبب: ${notes}` : ''}`
                ]
            );

            const actionColor = approved ? colors.green : colors.red;
            const actionEmoji = approved ? '✅' : '❌';

            printBox(`${actionEmoji} POST REVIEWED`, actionColor, [
                `${actionColor}║ 🆔 Post ID: ${colors.gold}${postId}${colors.reset}`,
                `${actionColor}║ 👤 Author: ${colors.gold}${post.user_name}${colors.reset}`,
                `${actionColor}║ 👤 Reviewer: ${colors.gold}${req.user.name}${colors.reset}`,
                `${actionColor}║ 📝 Decision: ${colors.gold}${approved ? 'Approved' : 'Rejected'}${colors.reset}`,
                `${actionColor}║ 📋 Notes: ${colors.gold}${notes || '—'}${colors.reset}`,
            ]);

            res.json({
                success: true,
                message: approved ? '✅ تم قبول المنشور' : '❌ تم رفض المنشور'
            });
        } catch (error) {
            console.error(`${colors.red}❌ [Moderation] خطأ في المراجعة:${colors.reset}`, error.message);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // =====================================
    // ✅ إحصائيات الرقابة
    // =====================================
    getStats: async (req, res) => {
        try {
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: "غير مصرح"
                });
            }

            // إحصائيات يومية لآخر 30 يوم
            const [stats] = await db.query(
                `SELECT * FROM moderation_stats ORDER BY date DESC LIMIT 30`,
                []
            );

            // ملخص عام
            const [summary] = await db.query(
                `SELECT 
                    COUNT(*) as total_violations,
                    SUM(CASE WHEN action_taken = 'permanent_ban' THEN 1 ELSE 0 END) as permanent_bans,
                    SUM(CASE WHEN action_taken = 'temp_ban' THEN 1 ELSE 0 END) as temp_bans,
                    SUM(CASE WHEN action_taken = 'warning' THEN 1 ELSE 0 END) as warnings,
                    SUM(CASE WHEN violation_type = 'nudity' THEN 1 ELSE 0 END) as nudity_cases,
                    SUM(CASE WHEN violation_type = 'violence' THEN 1 ELSE 0 END) as violence_cases,
                    SUM(CASE WHEN violation_type = 'hate_speech' THEN 1 ELSE 0 END) as hate_speech_cases,
                    SUM(CASE WHEN violation_type = 'harassment' THEN 1 ELSE 0 END) as harassment_cases,
                    SUM(CASE WHEN violation_type = 'spam' THEN 1 ELSE 0 END) as spam_cases
                 FROM moderation_violations
                 WHERE created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)`,
                []
            );

            // أكثر المستخدمين مخالفة
            const [topViolators] = await db.query(
                `SELECT 
                    u.id, u.name, u.photo,
                    COUNT(v.id) as violations_count,
                    MAX(v.created_at) as last_violation
                 FROM moderation_violations v
                 JOIN users u ON v.user_id = u.id
                 WHERE v.created_at > DATE_SUB(NOW(), INTERVAL 30 DAY)
                 GROUP BY u.id
                 ORDER BY violations_count DESC
                 LIMIT 5`,
                []
            );

            printBox("📊 MODERATION STATS", colors.purple, [
                `${colors.purple}║ 📈 Total violations: ${colors.gold}${summary[0].total_violations}${colors.reset}`,
                `${colors.purple}║ 🚫 Permanent bans: ${colors.gold}${summary[0].permanent_bans}${colors.reset}`,
                `${colors.purple}║ ⏳ Temp bans: ${colors.gold}${summary[0].temp_bans}${colors.reset}`,
                `${colors.purple}║ ⚠️ Warnings: ${colors.gold}${summary[0].warnings}${colors.reset}`,
                `${colors.purple}║ 🔞 Nudity: ${colors.gold}${summary[0].nudity_cases}${colors.reset}`,
                `${colors.purple}║ 💢 Violence: ${colors.gold}${summary[0].violence_cases}${colors.reset}`,
            ]);

            res.json({
                success: true,
                stats,
                summary: summary[0],
                topViolators
            });
        } catch (error) {
            console.error(`${colors.red}❌ [Moderation] خطأ في جلب الإحصائيات:${colors.reset}`, error.message);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // =====================================
    // ✅ جلب تفاصيل مخالفة معينة
    // =====================================
    getViolationDetails: async (req, res) => {
        try {
            if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
                return res.status(403).json({
                    success: false,
                    message: "غير مصرح"
                });
            }

            const { violationId } = req.params;

            const [violations] = await db.query(
                `SELECT v.*, 
                        u.name as user_name, u.email, u.phone,
                        p.content as post_content, p.media as post_media
                 FROM moderation_violations v
                 JOIN users u ON v.user_id = u.id
                 LEFT JOIN posts p ON v.post_id = p.id
                 WHERE v.id = ?`,
                [violationId]
            );

            if (violations.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "المخالفة غير موجودة"
                });
            }

            res.json({
                success: true,
                violation: violations[0]
            });
        } catch (error) {
            console.error(`${colors.red}❌ [Moderation] خطأ في جلب تفاصيل المخالفة:${colors.reset}`, error.message);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // =====================================
    // ✅ جلب تاريخ مخالفات مستخدم
    // =====================================
    getUserViolations: async (req, res) => {
        try {
            if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
                return res.status(403).json({
                    success: false,
                    message: "غير مصرح"
                });
            }

            const { userId } = req.params;

            const [violations] = await db.query(
                `SELECT v.*, p.content as post_content
                 FROM moderation_violations v
                 LEFT JOIN posts p ON v.post_id = p.id
                 WHERE v.user_id = ?
                 ORDER BY v.created_at DESC`,
                [userId]
            );

            res.json({
                success: true,
                violations
            });
        } catch (error) {
            console.error(`${colors.red}❌ [Moderation] خطأ في جلب مخالفات المستخدم:${colors.reset}`, error.message);
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

module.exports = moderationController;