// Routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../Controllers/authController");
const { handleProfilePhoto } = require("../middleware/uploadMiddleware");

// =====================================
// 📚 Routes المصادقة
// =====================================
router.post("/login", authController.login);
router.post("/signup", handleProfilePhoto, authController.signup);
router.post("/verify-otp", authController.verifyOTP);
router.post("/resend-otp", authController.resendOTP);
router.post("/forgot-password", authController.forgotPassword);
router.post("/verify-reset-otp", authController.verifyResetOTP);
router.post("/reset-password", authController.resetPassword);
router.post("/logout", authController.logout);

module.exports = router;