// middleware/banMiddleware.js
const db = require('../Config/db');

const banMiddleware = async (req, res, next) => {
    try {
        if (!req.userId) return next();

        // التحقق من وجود حظر نشط
        const [bans] = await db.query(
            `SELECT * FROM moderation_bans 
             WHERE user_id = ? AND (expires_at > NOW() OR expires_at IS NULL)`,
            [req.userId]
        );

        if (bans.length > 0) {
            const ban = bans[0];
            
            if (ban.ban_type === 'permanent') {
                return res.status(403).json({
                    success: false,
                    message: '❌ هذا الحساب محظور بشكل دائم',
                    reason: ban.reason
                });
            } else {
                const remaining = Math.ceil((new Date(ban.expires_at) - new Date()) / (1000 * 60 * 60 * 24));
                return res.status(403).json({
                    success: false,
                    message: `❌ هذا الحساب موقوف لمدة ${remaining} يوم`,
                    reason: ban.reason,
                    expiresAt: ban.expires_at
                });
            }
        }

        next();
    } catch (error) {
        console.error('❌ خطأ في banMiddleware:', error);
        next();
    }
};

module.exports = banMiddleware;