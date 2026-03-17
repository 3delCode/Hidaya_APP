// Config/db.js
const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'hidaya_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // إضافة timezone عشان التواريخ تظهر صح
    timezone: '+02:00'
});

const promisePool = pool.promise();

// اختبار الاتصال بقاعدة البيانات
const testConnection = async () => {
    try {
        const [rows] = await promisePool.query('SELECT 1 + 1 AS result');
        console.log('✅ Database connected successfully');
        
        // اختبار جلب الوقت الحالي
        const [time] = await promisePool.query('SELECT NOW() as currentTime');
        console.log(`📅 Server time: ${time[0].currentTime}`);
        
        return true;
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('❌ Please check your database credentials in .env file');
        return false;
    }
};

// تنفيذ الاختبار
testConnection();

module.exports = promisePool;