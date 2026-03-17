// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const db = require('../Config/db');

const authMiddleware = async (req, res, next) => {
  try {
    // ✅ تأكد من وجود headers
    const authHeader = req.headers?.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '❌ لم يتم توفير رمز التوكن. يرجى تسجيل الدخول.'
      });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    } catch (err) {
      if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: '❌ رمز التوكن غير صالح.'
        });
      }
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: '❌ انتهت صلاحية رمز التوكن. يرجى تسجيل الدخول مرة أخرى.'
        });
      }
      throw err;
    }

    const [users] = await db.query(
      'SELECT id, name, email, phone, role, status FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '❌ المستخدم غير موجود.'
      });
    }

    const user = users[0];

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: '❌ الحساب غير نشط. يرجى التواصل مع الدعم.'
      });
    }

    req.user = user;
    req.userId = user.id;
    req.userRole = user.role;

    next();

  } catch (error) {
    console.error('❌ [Auth] خطأ:', error.message);
    return res.status(500).json({
      success: false,
      message: '❌ حدث خطأ داخلي في الخادم.'
    });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: '❌ يجب تسجيل الدخول أولاً.'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: '❌ غير مصرح بالدخول. هذه الصفحة تتطلب صلاحيات أدمن.'
    });
  }

  next();
};

module.exports = authMiddleware;
module.exports.adminMiddleware = adminMiddleware;