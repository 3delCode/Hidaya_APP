// controllers/competitionController.js
const db = require("../Config/db");

// =====================================
// 🎨 CONSOLE COLORS
// =====================================
const colors = {
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  purple: "\x1b[35m",
  cyan: "\x1b[36m",
  gold: "\x1b[38;5;214m",
  reset: "\x1b[0m"
};

// =====================================
// 📦 Print Box Function
// =====================================
const printBox = (title, color, contentLines) => {
  const width = 70;
  const titleLine = `${color}║${" ".repeat(Math.floor((width - title.length - 4) / 2))}${title}${" ".repeat(Math.ceil((width - title.length - 4) / 2))}${color}║${colors.reset}`;

  console.log(`\n${color}╔${"═".repeat(width)}╗${colors.reset}`);
  console.log(titleLine);
  console.log(`${color}╠${"═".repeat(width)}╣${colors.reset}`);
  
  contentLines.forEach(line => {
    console.log(line);
  });
  
  console.log(`${color}╚${"═".repeat(width)}╝${colors.reset}\n`);
};

const competitionController = {
  // =====================================
  // ✅ جلب كل المسابقات (عام)
  // =====================================
  getAllCompetitions: async (req, res) => {
    try {
      console.log(`${colors.blue}📋 [Competitions] جلب كل المسابقات${colors.reset}`);
      
      const [competitions] = await db.query(
        `SELECT 
          c.*,
          (SELECT COUNT(*) FROM competitions_questions WHERE competition_id = c.id) as total_questions
        FROM competitions c
        ORDER BY 
          CASE c.difficulty 
            WHEN 'easy' THEN 1 
            WHEN 'medium' THEN 2 
            WHEN 'hard' THEN 3 
          END,
          c.created_at DESC`
      );

      printBox("📋 ALL COMPETITIONS FETCHED", colors.green, [
        `${colors.green}║ ${colors.reset}📊 Total: ${colors.gold}${competitions.length}${colors.reset}`,
        `${colors.green}║ ${colors.reset}🟢 Easy: ${colors.gold}${competitions.filter(c => c.difficulty === 'easy').length}${colors.reset}`,
        `${colors.green}║ ${colors.reset}🟡 Medium: ${colors.gold}${competitions.filter(c => c.difficulty === 'medium').length}${colors.reset}`,
        `${colors.green}║ ${colors.reset}🔴 Hard: ${colors.gold}${competitions.filter(c => c.difficulty === 'hard').length}${colors.reset}`,
        `${colors.green}║ ${colors.reset}✅ Active: ${colors.gold}${competitions.filter(c => c.status === 'active').length}${colors.reset}`
      ]);

      res.json({
        success: true,
        data: competitions,
        competitions: competitions
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في جلب المسابقات" 
      });
    }
  },

  // =====================================
  // ✅ جلب مسابقة معينة
  // =====================================
  getCompetitionById: async (req, res) => {
    try {
      const { id } = req.params;
      
      const [competitions] = await db.query(
        "SELECT * FROM competitions WHERE id = ?",
        [id]
      );

      if (competitions.length === 0) {
        printBox("❌ COMPETITION NOT FOUND", colors.red, [
          `${colors.red}║ ${colors.reset}🆔 ID: ${colors.gold}${id}${colors.reset}`
        ]);
        return res.status(404).json({ 
          success: false, 
          message: "المسابقة غير موجودة" 
        });
      }

      const [questions] = await db.query(
        `SELECT 
          id, question, option1, option2, option3, option4, points
        FROM competitions_questions 
        WHERE competition_id = ? 
        ORDER BY id`,
        [id]
      );

      printBox("✅ COMPETITION FETCHED", colors.green, [
        `${colors.green}║ ${colors.reset}🆔 ID: ${colors.gold}${id}${colors.reset}`,
        `${colors.green}║ ${colors.reset}📌 Title: ${colors.gold}${competitions[0].title}${colors.reset}`,
        `${colors.green}║ ${colors.reset}📊 Difficulty: ${colors.gold}${competitions[0].difficulty}${colors.reset}`,
        `${colors.green}║ ${colors.reset}❓ Questions: ${colors.gold}${questions.length}${colors.reset}`,
        `${colors.green}║ ${colors.reset}✅ Status: ${colors.gold}${competitions[0].status}${colors.reset}`
      ]);

      res.json({
        success: true,
        data: {
          ...competitions[0],
          questions
        }
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في جلب المسابقة" 
      });
    }
  },

  // =====================================
  // ✅ بدء مسابقة (محتاج تسجيل دخول)
  // =====================================
  startCompetition: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.userId;

      console.log(`${colors.purple}▶️ [Competitions] بدء مسابقة: ${id} للمستخدم: ${userId}${colors.reset}`);

      // التحقق من وجود المسابقة
      const [competitions] = await db.query(
        "SELECT * FROM competitions WHERE id = ? AND status = 'active'",
        [id]
      );

      if (competitions.length === 0) {
        printBox("❌ COMPETITION NOT AVAILABLE", colors.red, [
          `${colors.red}║ ${colors.reset}🆔 ID: ${colors.gold}${id}${colors.reset}`,
          `${colors.red}║ ${colors.reset}👤 User: ${colors.gold}${userId}${colors.reset}`
        ]);
        return res.status(404).json({ 
          success: false, 
          message: "المسابقة غير موجودة أو غير متاحة" 
        });
      }

      // جلب أسئلة المسابقة
      const [questions] = await db.query(
        `SELECT 
          id, question, option1, option2, option3, option4, points
        FROM competitions_questions 
        WHERE competition_id = ? 
        ORDER BY id`,
        [id]
      );

      if (questions.length === 0) {
        printBox("❌ NO QUESTIONS FOUND", colors.red, [
          `${colors.red}║ ${colors.reset}🆔 Competition ID: ${colors.gold}${id}${colors.reset}`
        ]);
        return res.status(404).json({ 
          success: false, 
          message: "لا توجد أسئلة لهذه المسابقة" 
        });
      }

      // إنشاء session ID فريد
      const sessionId = Date.now() + '-' + Math.random().toString(36).substring(2, 15);

      // تسجيل بدء المسابقة في جدول النتائج
      await db.query(
        `INSERT INTO competitions_results 
         (competition_id, user_id, status, started_at) 
         VALUES (?, ?, 'in_progress', NOW())`,
        [id, userId]
      );

      printBox("🚀 COMPETITION STARTED", colors.purple, [
        `${colors.purple}║ ${colors.reset}👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.purple}║ ${colors.reset}🆔 Competition: ${colors.gold}${id} - ${competitions[0].title}${colors.reset}`,
        `${colors.purple}║ ${colors.reset}🔑 Session ID: ${colors.gold}${sessionId}${colors.reset}`,
        `${colors.purple}║ ${colors.reset}❓ Total Questions: ${colors.gold}${questions.length}${colors.reset}`
      ]);

      res.json({
        success: true,
        message: "تم بدء المسابقة بنجاح",
        sessionId: sessionId,
        competition: competitions[0],
        questions: questions
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في بدء المسابقة:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في بدء المسابقة" 
      });
    }
  },

  // =====================================
  // ✅ تقديم إجابة (معدلة مع PrintBox)
  // =====================================
  submitAnswer: async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { questionId, answer } = req.body;
      const userId = req.userId;

      console.log(`${colors.blue}📝 [Competitions] إجابة للسؤال: ${questionId} من المستخدم: ${userId}${colors.reset}`);

      // التحقق من صحة الإجابة
      const [questions] = await db.query(
        "SELECT * FROM competitions_questions WHERE id = ?",
        [questionId]
      );

      if (questions.length === 0) {
        printBox("❌ QUESTION NOT FOUND", colors.red, [
          `${colors.red}║ ${colors.reset}🆔 Question ID: ${colors.gold}${questionId}${colors.reset}`,
          `${colors.red}║ ${colors.reset}👤 User ID: ${colors.gold}${userId}${colors.reset}`,
          `${colors.red}║ ${colors.reset}🔑 Session: ${colors.gold}${sessionId}${colors.reset}`
        ]);
        return res.status(404).json({ 
          success: false, 
          message: "السؤال غير موجود" 
        });
      }

      const question = questions[0];
      const isCorrect = (parseInt(answer) === question.correct_answer);
      const pointsEarned = isCorrect ? question.points : 0;

      const resultColor = isCorrect ? colors.green : colors.red;
      const resultEmoji = isCorrect ? "✅" : "❌";

      printBox(`📊 ANSWER RESULT ${resultEmoji}`, resultColor, [
        `${resultColor}║ ${colors.reset}👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${resultColor}║ ${colors.reset}🔑 Session: ${colors.gold}${sessionId}${colors.reset}`,
        `${resultColor}║ ${colors.reset}🆔 Question: ${colors.gold}${questionId}${colors.reset}`,
        `${resultColor}║ ${colors.reset}📝 Question: ${colors.gold}${question.question.substring(0, 40)}...${colors.reset}`,
        `${resultColor}║ ${colors.reset}🔢 Your Answer: ${colors.gold}${answer} - ${question[`option${answer}`] || 'غير معروف'}${colors.reset}`,
        `${resultColor}║ ${colors.reset}✅ Correct Answer: ${colors.gold}${question.correct_answer} - ${question[`option${question.correct_answer}`]}${colors.reset}`,
        `${resultColor}║ ${colors.reset}💰 Points Earned: ${colors.gold}${pointsEarned}${colors.reset}`,
        `${resultColor}║ ${colors.reset}📊 Result: ${colors.gold}${isCorrect ? 'صحيحة ✓' : 'خاطئة ✗'}${colors.reset}`
      ]);

      res.json({
        success: true,
        isCorrect: isCorrect,
        correctAnswer: question.correct_answer,
        correctAnswerText: question[`option${question.correct_answer}`],
        pointsEarned: pointsEarned,
        message: isCorrect ? "إجابة صحيحة! أحسنت" : `إجابة خاطئة. الإجابة الصحيحة هي: ${question[`option${question.correct_answer}`]}`
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في التحقق من الإجابة:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في التحقق من الإجابة" 
      });
    }
  },

  // =====================================
  // ✅ حفظ النتيجة (بعد انتهاء المسابقة)
  // =====================================
  saveResult: async (req, res) => {
    try {
      const { competitionId, score, totalQuestions } = req.body;
      const userId = req.userId;

      console.log(`${colors.yellow}💾 [Competitions] حفظ نتيجة للمستخدم: ${userId}, مسابقة: ${competitionId}${colors.reset}`);

      // التحقق من وجود المسابقة
      const [competitions] = await db.query(
        "SELECT * FROM competitions WHERE id = ?",
        [competitionId]
      );

      if (competitions.length === 0) {
        printBox("❌ COMPETITION NOT FOUND", colors.red, [
          `${colors.red}║ ${colors.reset}🆔 Competition: ${colors.gold}${competitionId}${colors.reset}`,
          `${colors.red}║ ${colors.reset}👤 User: ${colors.gold}${userId}${colors.reset}`
        ]);
        return res.status(404).json({ 
          success: false, 
          message: "المسابقة غير موجودة" 
        });
      }

      // حساب عدد الإجابات الصحيحة (تقديري)
      const correctAnswers = Math.round(score / 10); // لو كل سؤال بـ 10 نقاط

      // حفظ النتيجة في جدول competitions_results
      const [result] = await db.query(
        `INSERT INTO competitions_results 
         (competition_id, user_id, score, total_questions, correct_answers, status, completed_at) 
         VALUES (?, ?, ?, ?, ?, 'completed', NOW())`,
        [competitionId, userId, score, totalQuestions, correctAnswers]
      );

      // تحديث عدد المشاركين في المسابقة
      await db.query(
        `UPDATE competitions 
         SET participants_count = participants_count + 1 
         WHERE id = ?`,
        [competitionId]
      );

      printBox("💾 RESULT SAVED", colors.yellow, [
        `${colors.yellow}║ ${colors.reset}👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}🆔 Competition: ${colors.gold}${competitionId} - ${competitions[0].title}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}💰 Score: ${colors.gold}${score}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}📊 Correct: ${colors.gold}${correctAnswers}/${totalQuestions}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}📝 Result ID: ${colors.gold}${result.insertId}${colors.reset}`
      ]);

      res.json({
        success: true,
        message: "تم حفظ النتيجة بنجاح",
        resultId: result.insertId
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في حفظ النتيجة:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في حفظ النتيجة" 
      });
    }
  },

  // =====================================
  // ✅ إنهاء المسابقة (طريقة بديلة)
  // =====================================
  finishCompetition: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.userId;
      const { score, totalQuestions, correctAnswers, timeTaken } = req.body;

      console.log(`${colors.yellow}🏁 [Competitions] إنهاء مسابقة: ${id} للمستخدم: ${userId}${colors.reset}`);

      // التحقق من وجود المسابقة
      const [competitions] = await db.query(
        "SELECT * FROM competitions WHERE id = ?",
        [id]
      );

      if (competitions.length === 0) {
        printBox("❌ COMPETITION NOT FOUND", colors.red, [
          `${colors.red}║ ${colors.reset}🆔 Competition: ${colors.gold}${id}${colors.reset}`,
          `${colors.red}║ ${colors.reset}👤 User: ${colors.gold}${userId}${colors.reset}`
        ]);
        return res.status(404).json({ 
          success: false, 
          message: "المسابقة غير موجودة" 
        });
      }

      // تحديث نتيجة المستخدم (لو في record in_progress)
      const [result] = await db.query(
        `UPDATE competitions_results 
         SET score = ?, total_questions = ?, correct_answers = ?, 
             completed_at = NOW(), status = 'completed'
         WHERE competition_id = ? AND user_id = ? AND status = 'in_progress'
         ORDER BY started_at DESC LIMIT 1`,
        [score, totalQuestions, correctAnswers, id, userId]
      );

      // لو مفيش record in_progress، نضيف record جديد
      if (result.affectedRows === 0) {
        await db.query(
          `INSERT INTO competitions_results 
           (competition_id, user_id, score, total_questions, correct_answers, status, completed_at) 
           VALUES (?, ?, ?, ?, ?, 'completed', NOW())`,
          [id, userId, score, totalQuestions, correctAnswers]
        );
      }

      // تحديث عدد المشاركين في المسابقة
      await db.query(
        `UPDATE competitions 
         SET participants_count = participants_count + 1 
         WHERE id = ?`,
        [id]
      );

      const minutes = Math.floor(timeTaken / 60);
      const seconds = timeTaken % 60;

      printBox("🏁 COMPETITION FINISHED", colors.yellow, [
        `${colors.yellow}║ ${colors.reset}👤 User: ${colors.gold}${userId}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}🆔 Competition: ${colors.gold}${id} - ${competitions[0].title}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}💰 Score: ${colors.gold}${score}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}📊 Correct: ${colors.gold}${correctAnswers}/${totalQuestions}${colors.reset}`,
        `${colors.yellow}║ ${colors.reset}⏱️ Time: ${colors.gold}${minutes}:${seconds.toString().padStart(2, '0')}${colors.reset}`
      ]);

      res.json({
        success: true,
        message: "تم حفظ النتيجة بنجاح",
        result: {
          score,
          totalQuestions,
          correctAnswers,
          timeTaken
        }
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في إنهاء المسابقة:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في إنهاء المسابقة" 
      });
    }
  },

  // =====================================
  // ✅ جلب نتائج المستخدم
  // =====================================
  getUserResults: async (req, res) => {
    try {
      const userId = req.userId;

      const [results] = await db.query(
        `SELECT cr.*, c.title, c.difficulty
         FROM competitions_results cr
         JOIN competitions c ON cr.competition_id = c.id
         WHERE cr.user_id = ? AND cr.status = 'completed'
         ORDER BY cr.completed_at DESC`,
        [userId]
      );

      printBox("📊 USER RESULTS", colors.blue, [
        `${colors.blue}║ ${colors.reset}👤 User ID: ${colors.gold}${userId}${colors.reset}`,
        `${colors.blue}║ ${colors.reset}📊 Total Results: ${colors.gold}${results.length}${colors.reset}`,
        `${colors.blue}║ ${colors.reset}🏆 Total Score: ${colors.gold}${results.reduce((acc, r) => acc + r.score, 0)}${colors.reset}`,
        `${colors.blue}║ ${colors.reset}🎯 Avg Score: ${colors.gold}${Math.round(results.reduce((acc, r) => acc + r.score, 0) / (results.length || 1))}${colors.reset}`
      ]);

      res.json({
        success: true,
        results: results
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في جلب النتائج:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في جلب النتائج" 
      });
    }
  },

  // =====================================
  // ✅ لوحة المتصدرين لمسابقة معينة
  // =====================================
  getCompetitionLeaderboard: async (req, res) => {
    try {
      const { id } = req.params;

      const [leaderboard] = await db.query(
        `SELECT 
          u.id,
          u.name,
          u.photo,
          cr.score,
          cr.correct_answers,
          cr.total_questions,
          ROUND((cr.correct_answers / cr.total_questions * 100), 1) as accuracy,
          TIMESTAMPDIFF(SECOND, cr.started_at, cr.completed_at) as time_taken,
          cr.completed_at
        FROM competitions_results cr
        JOIN users u ON cr.user_id = u.id
        WHERE cr.competition_id = ? AND cr.status = 'completed'
        ORDER BY cr.score DESC, accuracy DESC, time_taken ASC
        LIMIT 50`,
        [id]
      );

      // إضافة الترتيب
      const leaderboardWithRank = leaderboard.map((user, index) => ({
        ...user,
        rank: index + 1
      }));

      // تجهيز روابط الصور
      leaderboardWithRank.forEach(user => {
        if (user.photo) {
          user.photo = `${req.protocol}://${req.get('host')}${user.photo}`;
        }
      });

      const topThree = leaderboardWithRank.slice(0, 3);

      printBox("🏆 COMPETITION LEADERBOARD", colors.gold, [
        `${colors.gold}║ ${colors.reset}🆔 Competition ID: ${colors.gold}${id}${colors.reset}`,
        `${colors.gold}║ ${colors.reset}👥 Total Players: ${colors.gold}${leaderboard.length}${colors.reset}`,
        `${colors.gold}║ ${colors.reset}🥇 1st: ${colors.gold}${topThree[0]?.name || '—'} (${topThree[0]?.score || 0})${colors.reset}`,
        `${colors.gold}║ ${colors.reset}🥈 2nd: ${colors.gold}${topThree[1]?.name || '—'} (${topThree[1]?.score || 0})${colors.reset}`,
        `${colors.gold}║ ${colors.reset}🥉 3rd: ${colors.gold}${topThree[2]?.name || '—'} (${topThree[2]?.score || 0})${colors.reset}`
      ]);

      res.json({
        success: true,
        leaderboard: leaderboardWithRank
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في جلب متصدرين المسابقة:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في جلب المتصدرين" 
      });
    }
  },

  // =====================================
  // ✅ لوحة المتصدرين العامة (جميع المسابقات)
  // =====================================
  getGlobalLeaderboard: async (req, res) => {
    try {
      console.log(`${colors.purple}🌍 [Competitions] جلب المتصدرين العام${colors.reset}`);

      const [leaderboard] = await db.query(
        `SELECT 
          u.id,
          u.name,
          u.photo,
          COUNT(DISTINCT cr.competition_id) as competitions_played,
          SUM(cr.score) as total_score,
          MAX(cr.score) as best_score,
          MAX(cr.completed_at) as last_played
        FROM users u
        JOIN competitions_results cr ON u.id = cr.user_id
        WHERE cr.status = 'completed'
        GROUP BY u.id, u.name, u.photo
        HAVING COUNT(cr.id) > 0
        ORDER BY total_score DESC
        LIMIT 100`
      );

      // إضافة الترتيب
      const leaderboardWithRank = leaderboard.map((user, index) => ({
        ...user,
        rank: index + 1
      }));

      // تجهيز روابط الصور
      leaderboardWithRank.forEach(user => {
        if (user.photo) {
          user.photo = `${req.protocol}://${req.get('host')}${user.photo}`;
        }
      });

      const topThree = leaderboardWithRank.slice(0, 3);

      printBox("🌍 GLOBAL LEADERBOARD", colors.purple, [
        `${colors.purple}║ ${colors.reset}👥 Total Players: ${colors.gold}${leaderboard.length}${colors.reset}`,
        `${colors.purple}║ ${colors.reset}🥇 1st: ${colors.gold}${topThree[0]?.name || '—'} (${topThree[0]?.total_score || 0})${colors.reset}`,
        `${colors.purple}║ ${colors.reset}🥈 2nd: ${colors.gold}${topThree[1]?.name || '—'} (${topThree[1]?.total_score || 0})${colors.reset}`,
        `${colors.purple}║ ${colors.reset}🥉 3rd: ${colors.gold}${topThree[2]?.name || '—'} (${topThree[2]?.total_score || 0})${colors.reset}`,
        `${colors.purple}║ ${colors.reset}📊 Total Competitions: ${colors.gold}${leaderboard.reduce((acc, u) => acc + u.competitions_played, 0)}${colors.reset}`
      ]);

      res.json({
        success: true,
        leaderboard: leaderboardWithRank
      });
    } catch (error) {
      console.error(`${colors.red}❌ [Competitions] خطأ في جلب المتصدرين العام:${colors.reset}`, error.message);
      res.status(500).json({ 
        success: false, 
        message: "حدث خطأ في جلب المتصدرين" 
      });
    }
  },
  // =====================================
// 👥 ترتيب الأصدقاء في المسابقات (جديد)
// =====================================
getFriendsLeaderboard: async (req, res) => {
  try {
    const userId = req.userId;
    const { competitionId } = req.params;

    console.log(`${colors.purple}👥 [Competitions] جلب ترتيب الأصدقاء للمستخدم: ${userId} في مسابقة: ${competitionId}${colors.reset}`);

    // جلب أصدقاء المستخدم
    const [friends] = await db.query(
      `SELECT DISTINCT 
        CASE 
          WHEN f.user_id = ? THEN f.friend_id 
          ELSE f.user_id 
        END as friend_id
       FROM friendships f
       WHERE (f.user_id = ? OR f.friend_id = ?) AND f.status = 'accepted'`,
      [userId, userId, userId]
    );

    const friendIds = friends.map(f => f.friend_id);
    friendIds.push(userId); // إضافة المستخدم نفسه

    if (friendIds.length === 0) {
      return res.json({
        success: true,
        leaderboard: [],
        userRank: null
      });
    }

    const placeholders = friendIds.map(() => '?').join(',');

    // جلب ترتيب الأصدقاء في المسابقة
    const [leaderboard] = await db.query(
      `SELECT 
        u.id,
        u.name,
        u.photo,
        COALESCE(cr.score, 0) as score,
        COALESCE(cr.correct_answers, 0) as correct_answers,
        COALESCE(cr.total_questions, 0) as total_questions,
        CASE 
          WHEN cr.total_questions > 0 
          THEN ROUND((cr.correct_answers / cr.total_questions * 100), 1)
          ELSE 0 
        END as accuracy,
        COALESCE(cr.time_taken, 0) as time_taken,
        cr.completed_at,
        RANK() OVER (ORDER BY cr.score DESC, accuracy DESC, cr.time_taken ASC) as rank_position
      FROM users u
      LEFT JOIN competitions_results cr ON u.id = cr.user_id 
        AND cr.competition_id = ? AND cr.status = 'completed'
      WHERE u.id IN (${placeholders})
      ORDER BY cr.score DESC NULLS LAST, accuracy DESC NULLS LAST, cr.time_taken ASC`,
      [competitionId, ...friendIds]
    );

    // تجهيز روابط الصور
    leaderboard.forEach(user => {
      if (user.photo) {
        user.photo = `${req.protocol}://${req.get('host')}${user.photo}`;
      }
    });

    // العثور على ترتيب المستخدم الحالي
    const userRank = leaderboard.find(u => u.id === userId);
    const userPosition = userRank ? leaderboard.indexOf(userRank) + 1 : null;

    printBox("👥 FRIENDS LEADERBOARD", colors.purple, [
      `${colors.purple}║ 👤 User: ${colors.gold}${userId}${colors.reset}`,
      `${colors.purple}║ 👥 Friends in comp: ${colors.gold}${leaderboard.filter(u => u.score > 0).length}${colors.reset}`,
      `${colors.purple}║ 🏆 User rank: ${colors.gold}#${userPosition || 'N/A'}${colors.reset}`,
      `${colors.purple}║ 📊 Total friends: ${colors.gold}${leaderboard.length}${colors.reset}`
    ]);

    res.json({
      success: true,
      leaderboard: leaderboard,
      userRank: userRank ? { ...userRank, position: userPosition } : null
    });

  } catch (error) {
    console.error(`${colors.red}❌ [Competitions] خطأ في جلب ترتيب الأصدقاء:${colors.reset}`, error.message);
    res.status(500).json({ 
      success: false, 
      message: "حدث خطأ في جلب ترتيب الأصدقاء" 
    });
  }
},
};

module.exports = competitionController;