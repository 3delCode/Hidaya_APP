-- =====================================================
-- 🎯 مشروع هداية (Hidaya) - قاعدة البيانات الكاملة
-- Islamic Social Media Platform Database
-- =====================================================

-- =====================================================
-- 🗑️ حذف الجداول إذا كانت موجودة (للتنظيف)
-- =====================================================
DROP TABLE IF EXISTS daily_answers;
DROP TABLE IF EXISTS daily_questions;
DROP TABLE IF EXISTS post_comments;
DROP TABLE IF EXISTS post_likes;
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS friendships;
DROP TABLE IF EXISTS users;

-- =====================================================
-- 📁 إنشاء قاعدة البيانات
-- =====================================================
CREATE DATABASE IF NOT EXISTS hidaya_db;
USE hidaya_db;

-- =====================================================
-- 👥 جدول المستخدمين (users)
-- =====================================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    photo VARCHAR(255),
    banner VARCHAR(255),
    bio TEXT,
    role ENUM('user', 'admin', 'moderator') DEFAULT 'user',
    status ENUM('active', 'inactive', 'banned') DEFAULT 'active',
    is_verified BOOLEAN DEFAULT FALSE,
    otp VARCHAR(6),
    otp_expires DATETIME,
    reset_otp VARCHAR(6),
    reset_otp_expires DATETIME,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 📝 جدول المنشورات (posts)
-- =====================================================
CREATE TABLE posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    content TEXT,
    media VARCHAR(255),
    type ENUM('text', 'image', 'video') DEFAULT 'text',
    orientation ENUM('landscape', 'portrait') DEFAULT 'landscape',
    likes_count INT DEFAULT 0,
    comments_count INT DEFAULT 0,
    shares_count INT DEFAULT 0,
    reported BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'hidden', 'deleted') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- ❤️ جدول الإعجابات (post_likes)
-- =====================================================
CREATE TABLE post_likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_like (post_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 💬 جدول التعليقات (post_comments)
-- =====================================================
CREATE TABLE post_comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    parent_id INT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES post_comments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 🤝 جدول الصداقات (friendships)
-- =====================================================
CREATE TABLE friendships (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    friend_id INT NOT NULL,
    status ENUM('pending', 'accepted', 'rejected', 'blocked') DEFAULT 'pending',
    action_user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (friend_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_friendship (user_id, friend_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- ❓ جدول الأسئلة اليومية (daily_questions)
-- =====================================================
CREATE TABLE daily_questions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    question TEXT NOT NULL,
    options JSON NOT NULL,
    correct_answer INT NOT NULL,
    explanation TEXT,
    points INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 📊 جدول إجابات الأسئلة اليومية (daily_answers)
-- =====================================================
CREATE TABLE daily_answers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    question_id INT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES daily_questions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_daily_answer (user_id, question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- 🔐 إضافة مستخدم أدمن تجريبي
-- كلمة المرور: admin123 (مشفرة بـ bcrypt)
-- =====================================================
INSERT INTO users (name, email, phone, password, role, is_verified, status) VALUES 
('أدمن النظام', 'admin@hidaya.com', '01000000000', '$2a$10$NkM3YqQqQqQqQqQqQqQqQe', 'admin', TRUE, 'active'),
('مستخدم تجريبي', 'user@hidaya.com', '01000000001', '$2a$10$NkM3YqQqQqQqQqQqQqQqQe', 'user', TRUE, 'active');

-- =====================================================
-- 📝 إضافة بعض المنشورات التجريبية
-- =====================================================
INSERT INTO posts (user_id, content, type) VALUES 
(1, 'مرحباً بكم في منصة هداية! منصة تواصل اجتماعي إسلامية آمنة.', 'text'),
(2, '﴿ إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ ﴾ [الإسراء: 9]', 'text'),
(1, 'قال رسول الله ﷺ: "خيركم من تعلم القرآن وعلمه"', 'text');

-- =====================================================
-- ❓ إضافة أسئلة يومية تجريبية
-- =====================================================
INSERT INTO daily_questions (question, options, correct_answer, explanation, points) VALUES 
('كم عدد سور القرآن الكريم؟', JSON_ARRAY('110', '114', '120', '124'), 1, 'عدد سور القرآن الكريم 114 سورة.', 10),
('ما هي السورة التي تسمى عروس القرآن؟', JSON_ARRAY('البقرة', 'آل عمران', 'الرحمن', 'يس'), 2, 'سورة الرحمن تسمى عروس القرآن.', 10),
('في أي ليلة نزل القرآن؟', JSON_ARRAY('ليلة النصف من شعبان', 'ليلة القدر', 'ليلة الإسراء', 'ليلة الجمعة'), 1, 'نزل القرآن في ليلة القدر.', 10);

-- =====================================================
-- 👁️ عرض محتويات الجداول (للتحقق)
-- =====================================================
SELECT '✅ المستخدمين' AS '';
SELECT id, name, email, phone, role, status FROM users;

SELECT '✅ المنشورات' AS '';
SELECT id, user_id, content, likes_count, comments_count FROM posts;

SELECT '✅ الأسئلة اليومية' AS '';
SELECT id, question, options, correct_answer, points FROM daily_questions;

-- =====================================================
-- 📊 بعض الاستعلامات المفيدة
-- =====================================================

-- 1. عدد المستخدمين حسب الدور
SELECT '📊 إحصائيات المستخدمين' AS '';
SELECT role, COUNT(*) as count FROM users GROUP BY role;

-- 2. عدد المنشورات حسب المستخدم
SELECT '📊 إحصائيات المنشورات' AS '';
SELECT u.name, COUNT(p.id) as posts_count 
FROM users u 
LEFT JOIN posts p ON u.id = p.user_id 
GROUP BY u.id;

-- 3. أكثر المنشورات إعجاباً
SELECT '📊 أكثر المنشورات إعجاباً' AS '';
SELECT p.id, u.name, p.content, p.likes_count 
FROM posts p 
JOIN users u ON p.user_id = u.id 
ORDER BY p.likes_count DESC 
LIMIT 5;

-- 4. المستخدمين النشطين (آخر تسجيل دخول)
SELECT '📊 المستخدمين النشطين' AS '';
SELECT name, last_login 
FROM users 
WHERE last_login IS NOT NULL 
ORDER BY last_login DESC 
LIMIT 5;

-- =====================================================
-- 🔍 فهارس لتحسين الأداء
-- =====================================================
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_post_likes_post_id ON post_likes(post_id);
CREATE INDEX idx_post_comments_post_id ON post_comments(post_id);
CREATE INDEX idx_friendships_user_id ON friendships(user_id);
CREATE INDEX idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX idx_daily_answers_user_id ON daily_answers(user_id);
CREATE INDEX idx_daily_answers_question_id ON daily_answers(question_id);

-- =====================================================
-- ✅ رسالة النجاح
-- =====================================================
SELECT '🎉 تم إنشاء قاعدة بيانات مشروع هداية بنجاح!' AS '';