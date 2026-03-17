// server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http"); // 👈 استيراد HTTP
const { Server } = require("socket.io"); // 👈 استيراد Socket.IO
require("dotenv").config();

const app = express();
const server = http.createServer(app); // 👈 إنشاء سيرفر HTTP
const io = new Server(server, { // 👈 ربط Socket.IO
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  }
});

// =====================================
// 🎨 CONSOLE COLORS
// =====================================
const colors = { /* ... ألوانك ... */ };

// =====================================
// ✅ CORS Configuration
// =====================================
const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// =====================================
// ✅ Middlewares
// =====================================
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// =====================================
// 📁 Static files
// =====================================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =====================================
// 🚀 Routes
// =====================================
app.use("/api/auth", require("./Routes/authRoutes"));
app.use("/api/users", require("./Routes/userRoutes"));
app.use("/api/posts", require("./Routes/postRoutes"));
app.use("/api/friends", require("./Routes/friendshipRoutes"));
app.use("/api/competitions", require("./Routes/competitionRoutes"));
app.use("/api/messages", require("./Routes/messageRoutes"));
app.use("/api/lessons", require("./Routes/lessonRoutes"));
app.use("/api/moderation", require("./Routes/moderationRoutes"));
app.use("/api/stories", require("./Routes/storyRoutes"));
app.use("/api/admin", require("./Routes/adminRoutes"));

// =====================================
// 💬 WebSocket Connection Logic
// =====================================
// تخزين الـ socket connections (userId -> socketId)
const userSockets = new Map();

io.on('connection', (socket) => {
  console.log(`✅ New WebSocket connection: ${socket.id}`);

  // المستخدم بيسجل دخوله عن طريق الـ token
  socket.on('register', (userId) => {
    userSockets.set(userId, socket.id);
    console.log(`👤 User ${userId} registered with socket ${socket.id}`);
  });

  // إرسال رسالة خاصة لصديق
  socket.on('private message', ({ to, from, message }) => {
    const recipientSocketId = userSockets.get(to);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('private message', {
        from,
        message,
        timestamp: new Date()
      });
      // إرسال تأكيد للراسل أن الرسالة وصلت
      socket.emit('message delivered', { to, message });
    } else {
      socket.emit('user offline', { to });
    }
  });

  // المستخدم بيكتب... (اختياري)
  socket.on('typing', ({ to, from, isTyping }) => {
    const recipientSocketId = userSockets.get(to);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('typing', { from, isTyping });
    }
  });

  // فصل الاتصال
  socket.on('disconnect', () => {
    // حذف المستخدم من القائمة
    for (let [userId, socketId] of userSockets.entries()) {
      if (socketId === socket.id) {
        userSockets.delete(userId);
        console.log(`🔴 User ${userId} disconnected`);
        break;
      }
    }
  });
});

// =====================================
// 🏠 Home page
// =====================================
app.get("/", (req, res) => {
  res.json({
    message: `🚀 Hidaya API is running`,
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      posts: "/api/posts",
      friends: "/api/friends",
      competitions: "/api/competitions",
      admin: "/api/admin",
    },
  });
});

// =====================================
// ❌ 404 handler
// =====================================
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: "❌ المسار غير موجود" 
  });
});

// =====================================
// ⚠️ Error handler
// =====================================
app.use((err, req, res, next) => {
  console.error(`${colors.red}❌ Server Error:${colors.reset}`, err);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: '❌ حجم الملف كبير جداً'
    });
  }
  
  res.status(500).json({
    success: false,
    message: err.message || '❌ حدث خطأ في السيرفر'
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => { // 👈 استخدم server.listen بدل app.listen
  console.log("\n" + "╔" + "═".repeat(58) + "╗");
  console.log("║" + " ".repeat(22) + "🚀 SERVER RUNNING" + " ".repeat(22) + "║");
  console.log("╠" + "═".repeat(58) + "╣");
  console.log(`║  📌 Port: ${PORT}` + " ".repeat(49 - PORT.toString().length) + "║");
  console.log(`║  🌐 URL: http://localhost:${PORT}` + " ".repeat(41 - PORT.toString().length) + "║");
  console.log(`║  💬 WebSocket: ws://localhost:${PORT}` + " ".repeat(36 - PORT.toString().length) + "║");
  console.log("╚" + "═".repeat(58) + "╝\n");
});

module.exports = app;