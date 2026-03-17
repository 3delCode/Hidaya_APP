// models/Competition.js
const db = require('../Config/db');
const Competition = {
    // جلب كل المسابقات
    async getAll() {
        const [rows] = await db.execute('SELECT * FROM competitions ORDER BY id');
        return rows;
    },

    // جلب مسابقة بالـ ID مع أسئلتها
    async getWithQuestions(id) {
        const [competition] = await db.execute('SELECT * FROM competitions WHERE id = ?', [id]);
        const [questions] = await db.execute(
            'SELECT * FROM competition_questions WHERE competition_id = ? ORDER BY id',
            [id]
        );
        
        return {
            ...competition[0],
            questions
        };
    },

    // جلب أسئلة المسابقة فقط
    async getQuestions(competitionId) {
        const [rows] = await db.execute(
            'SELECT * FROM competition_questions WHERE competition_id = ? ORDER BY id',
            [competitionId]
        );
        return rows;
    },

    // حفظ نتيجة مسابقة
    async saveResult(userId, competitionId, score, totalQuestions, correctAnswers, timeTaken) {
        const [result] = await db.execute(
            `INSERT INTO competition_results (user_id, competition_id, score, total_questions, correct_answers, time_taken) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, competitionId, score, totalQuestions, correctAnswers, timeTaken]
        );
        return result.insertId;
    },

    // جلب نتائج مستخدم
    async getUserResults(userId) {
        const [rows] = await db.execute(
            `SELECT cr.*, c.title as competition_title, c.difficulty 
             FROM competition_results cr
             JOIN competitions c ON cr.competition_id = c.id
             WHERE cr.user_id = ?
             ORDER BY cr.created_at DESC`,
            [userId]
        );
        return rows;
    },

    // جلب أفضل النتائج (للوحة المتصدرين)
    async getLeaderboard(competitionId, limit = 10) {
        const [rows] = await db.execute(
            `SELECT cr.*, u.name, u.photo 
             FROM competition_results cr
             JOIN users u ON cr.user_id = u.id
             WHERE cr.competition_id = ?
             ORDER BY cr.score DESC, cr.time_taken ASC
             LIMIT ?`,
            [competitionId, limit]
        );
        return rows;
    }
};

module.exports = Competition;