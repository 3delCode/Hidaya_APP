// middleware/uploadMiddleware.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// =====================================
// 🎨 ألوان الكونسول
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

// =====================================
// 📁 إنشاء المجلدات المطلوبة
// =====================================
const createRequiredFolders = () => {
  const folders = [
    "./uploads/profiles",
    "./uploads/banners",
    "./uploads/posts/images",
    "./uploads/posts/videos",
    "./uploads/stories/images",
    "./uploads/stories/videos",
    "./uploads/chat/images",
    "./uploads/chat/videos",
    "./uploads/chat/audio",
    "./uploads/chat/files", // 👈 مجلد جديد للملفات
  ];

  folders.forEach((folder) => {
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
      console.log(`${colors.green}✅ تم إنشاء مجلد${colors.reset} ${folder}`);
    }
  });
};

createRequiredFolders();

// =====================================
// 🗑️ دوال مساعدة للحذف
// =====================================
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
  } catch (error) {
    console.error(
      `${colors.red}❌ خطأ في حذف الملف:${colors.reset}`,
      error.message,
    );
  }
  return false;
};

const deleteOldPhoto = (oldPhotoPath) => {
  if (oldPhotoPath) {
    const fullPath = path.join(__dirname, "..", oldPhotoPath);
    return deleteFile(fullPath);
  }
  return false;
};

// =====================================
// 🔗 الحصول على رابط كامل للصورة
// =====================================
const getImageUrl = (req, imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;

  const normalizedPath = imagePath.startsWith("/")
    ? imagePath
    : `/${imagePath}`;

  const cleanPath = normalizedPath.replace(/\/+/g, '/');
  
  if (req && req.protocol && req.get) {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    return `${baseUrl}${cleanPath}`;
  }

  return `http://localhost:5000${cleanPath}`;
};

// =====================================
// 🖼️ فلاتر الملفات
// =====================================
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = allowedTypes.test(file.mimetype.split("/")[1]);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error("❌ فقط الصور مسموح بها (jpeg, jpg, png, gif, webp)"));
  }
};

const videoFilter = (req, file, cb) => {
  const allowedTypes = /mp4|mov|avi|webm|mkv/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const allowedMimeTypes = [
    "video/mp4",
    "video/quicktime",
    "video/x-msvideo",
    "video/webm",
    "video/x-matroska",
  ];
  const mimetype = allowedMimeTypes.includes(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error("❌ صيغ الفيديو المدعومة: MP4, MOV, AVI, WebM, MKV"));
  }
};

// =====================================
// 🎵 فلتر الملفات الصوتية
// =====================================
const audioFilter = (req, file, cb) => {
  const allowedTypes = /mp3|wav|ogg|m4a|aac|webm/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const allowedMimeTypes = [
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
    "audio/mp4",
    "audio/aac",
    "audio/x-m4a",
    "audio/webm"
  ];
  const mimetype = allowedMimeTypes.includes(file.mimetype);

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error("❌ صيغ الصوت المدعومة: MP3, WAV, OGG, M4A, AAC, WebM"));
  }
};

// =====================================
// 📁 فلتر الملفات العامة (جديد)
// =====================================
const fileFilter = (req, file, cb) => {
  // الملفات المسموح بها - كل الأنواع
  const allowedTypes = [
    // PDF
    'application/pdf',
    // Word
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    // Excel
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    // PowerPoint
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    // Text
    'text/plain',
    // Zip
    'application/zip',
    'application/x-zip-compressed',
    // JSON
    'application/json',
    // Images (بعضها)
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    // Video (بعضها)
    'video/mp4', 'video/webm',
    // Audio (بعضها)
    'audio/mpeg', 'audio/wav', 'audio/ogg',
    // أي نوع آخر (اختياري)
    'application/octet-stream'
  ];

  // اسمح بكل الملفات تقريباً
  cb(null, true);
  
  // لو عايز تمنع أنواع معينة، استخدم الكود تحت:
  /*
  if (allowedTypes.includes(file.mimetype) || file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/') || file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error("❌ نوع الملف غير مدعوم"));
  }
  */
};

const mediaFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    imageFilter(req, file, cb);
  } else if (file.mimetype.startsWith("video/")) {
    videoFilter(req, file, cb);
  } else {
    cb(new Error("❌ فقط الصور والفيديو مسموح بها"));
  }
};

// =====================================
// 📸 تخزين الصور الشخصية
// =====================================
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/profiles/"),
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `profile-${userId}-${unique}${ext}`);
  },
});

const uploadProfilePhoto = multer({
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
}).single("photo");

const handleProfilePhoto = (req, res, next) => {
  uploadProfilePhoto(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      const photoPath = `/uploads/profiles/${req.file.filename}`;
      req.uploadedFile = {
        path: photoPath,
        filename: req.file.filename,
        size: req.file.size,
      };

      if (req.user?.photo) {
        req.oldPhoto = req.user.photo;
      }

      console.log(
        `${colors.green}✅ تم رفع الصورة الشخصية:${colors.reset} ${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 🖼️ تخزين البانر
// =====================================
const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/banners/"),
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `banner-${userId}-${unique}${ext}`);
  },
});

const uploadBanner = multer({
  storage: bannerStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
}).single("banner");

const handleBannerUpload = (req, res, next) => {
  uploadBanner(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      const bannerPath = `/uploads/banners/${req.file.filename}`;
      req.uploadedBanner = {
        path: bannerPath,
        filename: req.file.filename,
        size: req.file.size,
      };

      if (req.user?.banner) {
        req.oldBanner = req.user.banner;
      }

      console.log(
        `${colors.green}✅ تم رفع البانر:${colors.reset} ${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 🎬 تخزين منشورات
// =====================================
const postStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, "uploads/posts/images/");
    } else {
      cb(null, "uploads/posts/videos/");
    }
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const prefix = file.mimetype.startsWith("image/") ? "post-image" : "post-video";
    cb(null, `${prefix}-${userId}-${unique}${ext}`);
  },
});

const uploadPostMedia = multer({
  storage: postStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: mediaFilter,
}).single("media");

const handlePostMedia = (req, res, next) => {
  uploadPostMedia(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      const mediaPath = req.file.mimetype.startsWith("image/")
        ? `/uploads/posts/images/${req.file.filename}`
        : `/uploads/posts/videos/${req.file.filename}`;

      req.uploadedFile = {
        path: mediaPath,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
        mediaType: req.file.mimetype.startsWith("image/") ? "image" : "video",
      };

      console.log(
        `${colors.green}✅ تم رفع ملف:${colors.reset} ${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 📱 تخزين قصص
// =====================================
const storyStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, "uploads/stories/images/");
    } else {
      cb(null, "uploads/stories/videos/");
    }
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const prefix = file.mimetype.startsWith("image/") ? "story-image" : "story-video";
    cb(null, `${prefix}-${userId}-${unique}${ext}`);
  },
});

const uploadStoryMedia = multer({
  storage: storyStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: mediaFilter,
}).single("media");

const handleStoryMedia = (req, res, next) => {
  uploadStoryMedia(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      const mediaPath = req.file.mimetype.startsWith("image/")
        ? `/uploads/stories/images/${req.file.filename}`
        : `/uploads/stories/videos/${req.file.filename}`;

      req.uploadedFile = {
        path: mediaPath,
        filename: req.file.filename,
        size: req.file.size,
        mediaType: req.file.mimetype.startsWith("image/") ? "image" : "video",
      };

      console.log(
        `${colors.green}✅ تم رفع ملف القصة:${colors.reset} ${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 📸 تخزين صور الشات
// =====================================
const chatImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads/chat/images");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `img-${userId}-${unique}${ext}`);
  },
});

const uploadChatImage = multer({
  storage: chatImageStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: imageFilter,
}).single("image");

const handleChatImage = (req, res, next) => {
  uploadChatImage(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      req.uploadedFile = {
        path: `/uploads/chat/images/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
      };
      console.log(
        `${colors.green}✅ تم رفع صورة الشات:${colors.reset} /uploads/chat/images/${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 🎬 تخزين فيديوهات الشات
// =====================================
const chatVideoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/chat/videos/";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `chat-video-${userId}-${unique}${ext}`);
  },
});

const uploadChatVideo = multer({
  storage: chatVideoStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: videoFilter,
}).single("video");

const handleChatVideo = (req, res, next) => {
  uploadChatVideo(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      req.uploadedFile = {
        path: `/uploads/chat/videos/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
      };
      console.log(
        `${colors.green}✅ تم رفع فيديو الشات:${colors.reset} ${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 🎵 تخزين الملفات الصوتية
// =====================================
const chatAudioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads/chat/audio");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `audio-${userId}-${unique}${ext}`);
  },
});

const uploadChatAudio = multer({
  storage: chatAudioStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: audioFilter,
}).single("audio");

const handleChatAudio = (req, res, next) => {
  uploadChatAudio(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      req.uploadedFile = {
        path: `/uploads/chat/audio/${req.file.filename}`,
        filename: req.file.filename,
        size: req.file.size,
        duration: req.body.duration || 0,
      };
      console.log(
        `${colors.green}✅ تم رفع ملف صوتي:${colors.reset} ${req.file.filename}`,
      );
    }
    next();
  });
};

// =====================================
// 📁 تخزين الملفات العامة (جديد)
// =====================================
const chatFileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads/chat/files");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "temp";
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    // الحفاظ على الامتداد الأصلي
    const ext = path.extname(file.originalname);
    const originalName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `file-${userId}-${unique}-${originalName}${ext}`);
  },
});

const uploadChatFile = multer({
  storage: chatFileStorage,
  limits: { fileSize: 1024 * 1024 * 1024 }, // 1 جيجابايت
  fileFilter: fileFilter,
}).single("file");

const handleChatFile = (req, res, next) => {
  uploadChatFile(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (req.file) {
      req.uploadedFile = {
        path: `/uploads/chat/files/${req.file.filename}`,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      };
      console.log(
        `${colors.green}✅ تم رفع ملف:${colors.reset} ${req.file.originalname} (${(req.file.size / 1024 / 1024).toFixed(2)} MB)`,
      );
    }
    next();
  });
};

// =====================================
// 📦 تصدير كل الحاجة
// =====================================
module.exports = {
  handleProfilePhoto,
  uploadProfilePhoto,
  handleBannerUpload,
  uploadBanner,
  handlePostMedia,
  uploadPostMedia,
  handleStoryMedia,
  uploadStoryMedia,
  handleChatImage,
  handleChatVideo,
  handleChatAudio,
  handleChatFile, // ✅ تأكد من وجود هذا السطر
  deleteFile,
  deleteOldPhoto,
  getImageUrl,
};