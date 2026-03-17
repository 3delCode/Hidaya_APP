// controllers/authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../Config/db");
const {
  deleteOldPhoto,
  getImageUrl,
} = require("../middleware/uploadMiddleware");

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
  pink: "\x1b[38;5;201m",
  cyan: "\x1b[38;5;51m",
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

const authController = {
  // =====================================
  // ✅ LOGIN
  // =====================================
  login: async (req, res) => {
    try {
      const { phone, password } = req.body;

      const [users] = await db.query("SELECT * FROM users WHERE phone = ?", [phone]);

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: "رقم الهاتف أو كلمة المرور غير صحيحة",
        });
      }

      const user = users[0];

      if (user.status === "banned") {
        return res.status(403).json({
          success: false,
          message: "❌ هذا الحساب محظور",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "رقم الهاتف أو كلمة المرور غير صحيحة",
        });
      }

      // تحديث آخر ظهور
      await db.query("UPDATE users SET last_login = NOW() WHERE id = ?", [user.id]);

      const token = jwt.sign(
        { id: user.id, phone: user.phone, role: user.role },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "30d" },
      );

      // تجهيز رابط الصورة
      const photoUrl = getImageUrl(req, user.photo);
      const bannerUrl = getImageUrl(req, user.banner);

      const content = [
        `${colors.green}║ 👤 USER:${colors.reset}      ${user.name.padEnd(45)}`,
        `${colors.blue}║ 📱 PHONE:${colors.reset}     ${user.phone.padEnd(45)}`,
        `${colors.purple}║ 👑 ROLE:${colors.reset}      ${(user.role === "admin" ? "ADMIN 👑" : "USER 👤").padEnd(45)}`,
        `${colors.yellow}║ 🆔 USER ID:${colors.reset}   ${user.id.toString().padEnd(45)}`,
      ];

      printBox("🚀 LOGIN SUCCESS", colors.gold, content);

      // حذف كلمة المرور من الرد
      delete user.password;

      res.json({
        success: true,
        message: "✅ تم تسجيل الدخول بنجاح",
        token,
        user: {
          ...user,
          photo: photoUrl,
          banner: bannerUrl,
        },
      });
    } catch (error) {
      console.error(`${colors.red}❌ Login Error:${colors.reset}`, error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ SIGNUP
  // =====================================
  signup: async (req, res) => {
    try {
      const { name, phone, password, email, age, birthdate } = req.body;

      // التحقق من الحقول المطلوبة
      if (!name || !phone || !password) {
        return res.status(400).json({
          success: false,
          message: "الاسم ورقم الهاتف وكلمة المرور مطلوبون",
        });
      }

      // التحقق من أن age و birthdate مش فارغين
      if (!age) {
        return res.status(400).json({
          success: false,
          message: "العمر مطلوب",
        });
      }

      if (!birthdate) {
        return res.status(400).json({
          success: false,
          message: "تاريخ الميلاد مطلوب",
        });
      }

      // التحقق من وجود المستخدم
      const [existing] = await db.query("SELECT id FROM users WHERE phone = ?", [phone]);

      if (existing.length > 0) {
        if (req.file) deleteOldPhoto(req.uploadedFile?.path);
        return res.status(400).json({
          success: false,
          message: "رقم الهاتف موجود بالفعل",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const photoPath = req.uploadedFile?.path || null;

      // OTP عشوائي 4 أرقام (من 1000 إلى 9999)
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 دقائق

      // طباعة OTP في التيرمينال بشكل جميل
      console.log("\n" + "╔" + "═".repeat(58) + "╗");
      console.log("║" + " ".repeat(20) + "📱 REGISTRATION OTP" + " ".repeat(20) + "║");
      console.log("╠" + "═".repeat(58) + "╣");
      console.log(`║ 👤 NAME: ${name}`.padEnd(59) + "║");
      console.log(`║ 📱 PHONE: ${phone}`.padEnd(59) + "║");
      console.log(`║ 🎂 AGE: ${age}`.padEnd(59) + "║");
      console.log(`║ 📅 BIRTHDATE: ${birthdate}`.padEnd(59) + "║");
      console.log(`║ 🔑 OTP CODE: ${otp}`.padEnd(59) + "║")
      console.log("╚" + "═".repeat(58) + "╝\n");

      const [result] = await db.query(
        `INSERT INTO users 
         (name, email, phone, password, photo, age, birthdate, otp, otp_expires, is_verified) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          name,
          email || null,
          phone,
          hashedPassword,
          photoPath,
          parseInt(age),
          birthdate,
          otp,
          otpExpires,
        ],
      );

      const content = [
        `${colors.green}║ 👤 NAME:${colors.reset}        ${name.padEnd(45)}`,
        `${colors.blue}║ 📱 PHONE:${colors.reset}       ${phone.padEnd(45)}`,
        `${colors.purple}║ 🆔 USER ID:${colors.reset}     ${result.insertId.toString().padEnd(45)}`,
        `${colors.orange}║ 🔑 OTP CODE:${colors.reset}    ${otp.padEnd(45)}`,
        `${colors.cyan}║ 🎂 AGE:${colors.reset}           ${age.toString().padEnd(45)}`,
        `${colors.gray}║ 📅 BIRTHDATE:${colors.reset}     ${birthdate.padEnd(45)}`,
      ];

      if (photoPath) {
        content.push(
          `${colors.pink}║ 🖼️ PHOTO:${colors.reset}       ✅ Uploaded`,
        );
      }

      printBox("🌟 NEW USER REGISTRATION", colors.cyan, content);

      res.json({
        success: true,
        message: req.uploadedFile
          ? "✅ تم التسجيل مع الصورة"
          : "✅ تم التسجيل بنجاح",
        requires_verification: true,
        phone: phone,
        debug_otp: otp,
        userId: result.insertId,
      });
    } catch (error) {
      if (req.file) deleteOldPhoto(req.uploadedFile?.path);
      console.error(`${colors.red}❌ Signup Error:${colors.reset}`, error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ VERIFY OTP
  // =====================================
  verifyOTP: async (req, res) => {
    try {
      const { phone, otp } = req.body;

      const [users] = await db.query(
        "SELECT * FROM users WHERE phone = ? AND otp = ? AND otp_expires > NOW()",
        [phone, otp],
      );

      if (users.length === 0) {
        return res.status(400).json({
          success: false,
          message: "❌ رمز التحقق غير صحيح أو منتهي الصلاحية",
        });
      }

      const user = users[0];

      await db.query(
        "UPDATE users SET is_verified = 1, otp = NULL, otp_expires = NULL WHERE id = ?",
        [user.id],
      );

      const token = jwt.sign(
        { id: user.id, phone: user.phone, role: user.role },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "30d" },
      );

      const photoUrl = getImageUrl(req, user.photo);

      const content = [
        `${colors.green}║ 👤 USER:${colors.reset}        ${user.name.padEnd(45)}`,
        `${colors.blue}║ 📱 PHONE:${colors.reset}       ${user.phone.padEnd(45)}`,
        `${colors.purple}║ 🆔 ID:${colors.reset}          ${user.id.toString().padEnd(45)}`,
      ];

      printBox("🎉 ACCOUNT VERIFIED", colors.yellow, content);

      delete user.password;
      delete user.otp;
      delete user.otp_expires;

      res.json({
        success: true,
        message: "✅ تم التحقق بنجاح",
        token,
        user: {
          ...user,
          photo: photoUrl,
        },
      });
    } catch (error) {
      console.error(`${colors.red}❌ Verification Error:${colors.reset}`, error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ RESEND OTP
  // =====================================
  resendOTP: async (req, res) => {
    try {
      const { phone } = req.body;

      const [users] = await db.query("SELECT id FROM users WHERE phone = ?", [phone]);

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "المستخدم غير موجود",
        });
      }

      // OTP عشوائي 4 أرقام
      const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
      const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 دقائق

      await db.query("UPDATE users SET otp = ?, otp_expires = ? WHERE id = ?", [
        newOtp,
        expires,
        users[0].id,
      ]);

      // طباعة OTP جديد في التيرمينال
      console.log("\n" + "╔" + "═".repeat(58) + "╗");
      console.log("║" + " ".repeat(20) + "📱 OTP RESENT" + " ".repeat(20) + "║");
      console.log("╠" + "═".repeat(58) + "╣");
      console.log(`║ 📱 PHONE: ${phone}`.padEnd(59) + "║");
      console.log(`║ 🔑 NEW OTP: ${newOtp}`.padEnd(59) + "║");
      console.log("╚" + "═".repeat(58) + "╝\n");

      res.json({
        success: true,
        message: "✅ تم إرسال كود جديد",
        debug_otp: newOtp,
      });
    } catch (error) {
      console.error(`${colors.red}❌ Resend Error:${colors.reset}`, error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ FORGOT PASSWORD - STEP 1
  // =====================================
  forgotPassword: async (req, res) => {
    try {
      const { phone } = req.body;

      if (!phone) {
        return res.status(400).json({
          success: false,
          message: "رقم الهاتف مطلوب",
        });
      }

      // التحقق من وجود المستخدم
      const [users] = await db.query(
        "SELECT id, name FROM users WHERE phone = ?",
        [phone],
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "لا يوجد حساب بهذا الرقم",
        });
      }

      const user = users[0];

      // OTP عشوائي 4 أرقام
      const otp = Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 دقائق

      // حفظ OTP فى قاعدة البيانات
      await db.query(
        "UPDATE users SET reset_otp = ?, reset_otp_expires = ? WHERE id = ?",
        [otp, otpExpires, user.id],
      );

      // طباعة OTP في التيرمينال
      console.log("\n" + "╔" + "═".repeat(58) + "╗");
      console.log(
        "║" + " ".repeat(20) + "🔐 PASSWORD RESET OTP" + " ".repeat(20) + "║",
      );
      console.log("╠" + "═".repeat(58) + "╣");
      console.log(`║ 👤 USER: ${user.name}`.padEnd(59) + "║");
      console.log(`║ 📱 PHONE: ${phone}`.padEnd(59) + "║");
      console.log(`║ 🔑 OTP CODE: ${otp}`.padEnd(59) + "║");
      console.log("╚" + "═".repeat(58) + "╝\n");

      res.json({
        success: true,
        message: "✅ تم إرسال رمز التحقق إلى هاتفك",
        debug_otp: otp,
      });
    } catch (error) {
      console.error("❌ خطأ في forgot-password:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ VERIFY RESET OTP - STEP 2
  // =====================================
  verifyResetOTP: async (req, res) => {
    try {
      const { phone, otp } = req.body;

      if (!phone || !otp) {
        return res.status(400).json({
          success: false,
          message: "رقم الهاتف والكود مطلوبان",
        });
      }

      // التحقق من OTP
      const [users] = await db.query(
        "SELECT id, name FROM users WHERE phone = ? AND reset_otp = ? AND reset_otp_expires > NOW()",
        [phone, otp],
      );

      if (users.length === 0) {
        return res.status(400).json({
          success: false,
          message: "❌ رمز التحقق غير صحيح أو منتهي الصلاحية",
        });
      }

      const user = users[0];

      // إنشاء توكن مؤقت لإعادة تعيين كلمة المرور (صالح لمدة 15 دقيقة)
      const resetToken = jwt.sign(
        { id: user.id, phone: user.phone, purpose: "reset_password" },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "15m" },
      );

      console.log("\n" + "╔" + "═".repeat(58) + "╗");
      console.log(
        "║" +
          " ".repeat(18) +
          "✅ OTP VERIFIED SUCCESSFULLY" +
          " ".repeat(18) +
          "║",
      );
      console.log("╠" + "═".repeat(58) + "╣");
      console.log(`║ 👤 USER: ${user.name}`.padEnd(59) + "║");
      console.log(`║ 📱 PHONE: ${phone}`.padEnd(59) + "║");
      console.log("╚" + "═".repeat(58) + "╝\n");

      res.json({
        success: true,
        message: "✅ تم التحقق بنجاح",
        resetToken: resetToken,
      });
    } catch (error) {
      console.error("❌ خطأ في verify-reset-otp:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ RESET PASSWORD - STEP 3
  // =====================================
  resetPassword: async (req, res) => {
    try {
      const { resetToken, newPassword, confirmPassword } = req.body;

      if (!resetToken || !newPassword || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "جميع الحقول مطلوبة",
        });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "كلمة المرور غير متطابقة",
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
        });
      }

      // التحقق من صحة التوكن
      let decoded;
      try {
        decoded = jwt.verify(
          resetToken,
          process.env.JWT_SECRET || "your-secret-key",
        );
      } catch (err) {
        return res.status(401).json({
          success: false,
          message: "❌ الرابط منتهي الصلاحية",
        });
      }

      // تشفير كلمة المرور الجديدة
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // تحديث كلمة المرور
      await db.query(
        "UPDATE users SET password = ?, reset_otp = NULL, reset_otp_expires = NULL WHERE id = ?",
        [hashedPassword, decoded.id],
      );

      // جلب المستخدم
      const [users] = await db.query(
        "SELECT id, name, email, phone, role FROM users WHERE id = ?",
        [decoded.id],
      );

      const user = users[0];

      // إنشاء توكن جديد للمستخدم
      const newToken = jwt.sign(
        { id: user.id, phone: user.phone, role: user.role },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "30d" },
      );

      console.log("\n" + "╔" + "═".repeat(58) + "╗");
      console.log(
        "║" +
          " ".repeat(16) +
          "🔑 PASSWORD RESET SUCCESSFULLY" +
          " ".repeat(16) +
          "║",
      );
      console.log("╠" + "═".repeat(58) + "╣");
      console.log(`║ 👤 USER: ${user.name}`.padEnd(59) + "║");
      console.log(`║ 📱 PHONE: ${user.phone}`.padEnd(59) + "║");
      console.log(`║ 🔐 PASSWORD: ✅ Updated`.padEnd(59) + "║");
      console.log("╚" + "═".repeat(58) + "╝\n");

      res.json({
        success: true,
        message: "✅ تم تغيير كلمة المرور بنجاح",
        token: newToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("❌ خطأ في reset-password:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },

  // =====================================
  // ✅ LOGOUT
  // =====================================
  logout: async (req, res) => {
    try {
      const token = req.header("Authorization")?.replace("Bearer ", "");

      if (token) {
        try {
          const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "your-secret-key",
          );
          await db.query("UPDATE users SET status = ? WHERE id = ?", [
            "inactive",
            decoded.id,
          ]);

          printBox("👋 USER LOGGED OUT", colors.purple, [
            `${colors.green}║ 👤 USER ID:${colors.reset}   ${decoded.id.toString().padEnd(45)}`,
          ]);
        } catch (err) {
          // التوكن غير صالح - نكمل عادي
        }
      }

      res.json({
        success: true,
        message: "✅ تم تسجيل الخروج بنجاح",
      });
    } catch (error) {
      console.error(`${colors.red}❌ Logout Error:${colors.reset}`, error);
      res.json({
        success: true,
        message: "تم تسجيل الخروج",
      });
    }
  }
};

module.exports = authController;