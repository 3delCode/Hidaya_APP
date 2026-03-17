// models/User.js
const db = require('../Config/db');

const User = {
    // إنشاء مستخدم جديد
    async create(userData) {
        const { name, email, phone, password, age, birthdate, gender, country, city } = userData;
        
        // ✅ الحقول الإجبارية
        if (!name || !email || !phone || !password) {
            throw new Error('البيانات الأساسية مطلوبة');
        }
        
        // ✅ كل الحقول الاختيارية تبقى null لو مش موجودة
        const [result] = await db.execute(
            `INSERT INTO users (name, email, phone, password, age, birthdate, gender, country, city) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name, 
                email, 
                phone, 
                password, 
                age || null,        // لو undefined → null
                birthdate || null,   // لو undefined → null
                gender || null,      // لو undefined → null
                country || null,     // لو undefined → null
                city || null         // لو undefined → null
            ]
        );
        return result.insertId;
    },

    // إنشاء مستخدم مع صورة
    async createWithPhoto(userData) {
        const { name, email, phone, password, age, birthdate, gender, country, city, photo } = userData;
        
        if (!name || !email || !phone || !password) {
            throw new Error('البيانات الأساسية مطلوبة');
        }
        
        const [result] = await db.execute(
            `INSERT INTO users (name, email, phone, password, age, birthdate, gender, country, city, photo) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name, 
                email, 
                phone, 
                password, 
                age || null,
                birthdate || null,
                gender || null,
                country || null,
                city || null,
                photo || null
            ]
        );
        return result.insertId;
    },

    // البحث بالبريد الإلكتروني
    async findByEmail(email) {
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        return rows[0];
    },

    // البحث برقم الهاتف
    async findByPhone(phone) {
        const [rows] = await db.execute('SELECT * FROM users WHERE phone = ?', [phone]);
        return rows[0];
    },

    // البحث بالـ ID
    async findById(id) {
        const [rows] = await db.execute(
            'SELECT id, name, email, phone, age, birthdate, gender, country, city, photo, bio, role, status, is_verified, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0];
    },

    // تحديث OTP
    async updateOTP(userId, otp) {
        await db.execute('UPDATE users SET otp = ? WHERE id = ?', [otp, userId]);
    },

    // تفعيل المستخدم
    async verifyUser(userId) {
        await db.execute('UPDATE users SET is_verified = true, otp = NULL WHERE id = ?', [userId]);
    },

    // تحديث آخر دخول
    async updateLastLogin(userId) {
        await db.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [userId]);
    },

    // الحصول على كل المستخدمين (للمشرف)
    async getAllUsers(limit = 50, offset = 0) {
        const [rows] = await db.execute(
            'SELECT id, name, email, phone, role, status, is_verified, created_at FROM users LIMIT ? OFFSET ?',
            [limit, offset]
        );
        return rows;
    },

    // تحديث حالة المستخدم (حظر/تفعيل)
    async updateStatus(userId, status) {
        await db.execute('UPDATE users SET status = ? WHERE id = ?', [status, userId]);
    },

    // تحديث الدور (رفع لمشرف)
    async updateRole(userId, role) {
        await db.execute('UPDATE users SET role = ? WHERE id = ?', [role, userId]);
    }
};

module.exports = User;