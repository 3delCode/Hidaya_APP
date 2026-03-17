// models/Story.js
const db = require('../Config/db');

const Story = {
  // إنشاء قصة جديدة
  create: async (storyData) => {
    const { user_id, media, media_type, text, bg_color, text_color } = storyData;
    
    const sql = `
      INSERT INTO stories 
      (user_id, media, media_type, text, bg_color, text_color) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const [result] = await db.execute(sql, [
        user_id, 
        media, 
        media_type, 
        text || null, 
        bg_color || '#1a3b32', 
        text_color || '#ffffff'
      ]);
      
      // إنشاء سجل إحصائيات للقصة
      await db.execute(
        'INSERT INTO story_stats (story_id) VALUES (?)',
        [result.insertId]
      );
      
      return {
        success: true,
        storyId: result.insertId,
        affectedRows: result.affectedRows
      };
    } catch (error) {
      console.error('❌ خطأ في إنشاء قصة:', error);
      throw error;
    }
  },

  // جلب قصة محددة
  findById: async (storyId) => {
    const sql = `
      SELECT s.*, 
             u.name as user_name, u.photo as user_photo,
             ss.views, ss.replies, ss.reactions
      FROM stories s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN story_stats ss ON s.id = ss.story_id
      WHERE s.id = ? AND s.expires_at > NOW()
    `;
    
    try {
      const [rows] = await db.execute(sql, [storyId]);
      return rows[0] || null;
    } catch (error) {
      console.error('❌ خطأ في جلب القصة:', error);
      throw error;
    }
  },

  // جلب قصص الأصدقاء
  findFriendsStories: async (userId, friendIds) => {
    if (!friendIds || friendIds.length === 0) return [];
    
    const placeholders = friendIds.map(() => '?').join(',');
    const sql = `
      SELECT s.*, 
             u.name as user_name, u.photo as user_photo,
             ss.views,
             (SELECT COUNT(*) FROM story_views sv WHERE sv.story_id = s.id) as views_count,
             CASE 
               WHEN EXISTS (
                 SELECT 1 FROM story_views sv 
                 WHERE sv.story_id = s.id AND sv.user_id = ?
               ) THEN 1 ELSE 0 
             END as viewed
      FROM stories s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN story_stats ss ON s.id = ss.story_id
      WHERE s.user_id IN (${placeholders})
        AND s.expires_at > NOW()
      ORDER BY s.created_at DESC
    `;
    
    try {
      const [rows] = await db.execute(sql, [userId, ...friendIds]);
      
      // تجميع القصص حسب المستخدم
      const userStories = {};
      rows.forEach(story => {
        const uid = story.user_id;
        if (!userStories[uid]) {
          userStories[uid] = {
            user_id: uid,
            user_name: story.user_name,
            user_photo: story.user_photo,
            hasUnviewed: story.viewed === 0,
            stories: []
          };
        }
        
        userStories[uid].stories.push({
          id: story.id,
          media: story.media,
          media_type: story.media_type,
          text: story.text,
          bg_color: story.bg_color,
          text_color: story.text_color,
          created_at: story.created_at,
          expires_at: story.expires_at,
          views_count: story.views_count,
          viewed: story.viewed === 1
        });
      });
      
      return Object.values(userStories);
    } catch (error) {
      console.error('❌ خطأ في جلب قصص الأصدقاء:', error);
      throw error;
    }
  },

  // تسجيل مشاهدة قصة
  addView: async (storyId, userId) => {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // تسجيل المشاهدة
      await connection.execute(
        'INSERT IGNORE INTO story_views (story_id, user_id) VALUES (?, ?)',
        [storyId, userId]
      );
      
      // تحديث عدد المشاهدات في story_stats
      await connection.execute(`
        INSERT INTO story_stats (story_id, views) 
        VALUES (?, 1) 
        ON DUPLICATE KEY UPDATE views = views + 1
      `, [storyId]);
      
      // تحديث viewed_count في جدول stories
      await connection.execute(`
        UPDATE stories 
        SET viewed_count = viewed_count + 1 
        WHERE id = ?
      `, [storyId]);
      
      await connection.commit();
      
      return { success: true };
    } catch (error) {
      await connection.rollback();
      console.error('❌ خطأ في تسجيل مشاهدة:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // جلب المشاهدات
  getViews: async (storyId) => {
    const sql = `
      SELECT sv.*, u.name, u.photo
      FROM story_views sv
      JOIN users u ON sv.user_id = u.id
      WHERE sv.story_id = ?
      ORDER BY sv.viewed_at DESC
    `;
    
    try {
      const [rows] = await db.execute(sql, [storyId]);
      return rows;
    } catch (error) {
      console.error('❌ خطأ في جلب المشاهدات:', error);
      throw error;
    }
  },

  // حذف قصة
  delete: async (storyId, userId) => {
    const sql = 'DELETE FROM stories WHERE id = ? AND user_id = ?';
    
    try {
      const [result] = await db.execute(sql, [storyId, userId]);
      return {
        success: result.affectedRows > 0,
        affectedRows: result.affectedRows
      };
    } catch (error) {
      console.error('❌ خطأ في حذف القصة:', error);
      throw error;
    }
  },

  // جلب قصص مستخدم معين
  findByUser: async (userId) => {
    const sql = `
      SELECT s.*, 
             ss.views,
             (SELECT COUNT(*) FROM story_views sv WHERE sv.story_id = s.id) as views_count
      FROM stories s
      LEFT JOIN story_stats ss ON s.id = ss.story_id
      WHERE s.user_id = ? AND s.expires_at > NOW()
      ORDER BY s.created_at DESC
    `;
    
    try {
      const [rows] = await db.execute(sql, [userId]);
      return rows;
    } catch (error) {
      console.error('❌ خطأ في جلب قصص المستخدم:', error);
      throw error;
    }
  },

  // تنظيف القصص المنتهية
  cleanExpired: async () => {
    try {
      const [result] = await db.execute(
        'DELETE FROM stories WHERE expires_at <= NOW()'
      );
      console.log(`🧹 تم حذف ${result.affectedRows} قصة منتهية`);
      return result.affectedRows;
    } catch (error) {
      console.error('❌ خطأ في تنظيف القصص:', error);
      throw error;
    }
  },

  // التحقق من ملكية القصة
  isOwner: async (storyId, userId) => {
    const [rows] = await db.execute(
      'SELECT id FROM stories WHERE id = ? AND user_id = ?',
      [storyId, userId]
    );
    return rows.length > 0;
  }
};

module.exports = Story;