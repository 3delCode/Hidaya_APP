// src/pages/LessonDetailsPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import './LessonDetailsPage.css';

export default function LessonDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  
  const [lesson, setLesson] = useState(null);
  const [comments, setComments] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);

  // ✅ تعريف fetchLesson أولاً (باستخدام useCallback)
  const fetchLesson = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.LessonsAPI.getLesson(id);
      if (response.success) {
        setLesson(response.lesson);
        setComments(response.comments || []);
        setSuggested(response.suggested || []);
        if (response.userInteraction) {
          setLiked(response.userInteraction.liked);
          setFavorited(response.userInteraction.favorited);
        }
      }
    } catch (error) {
      console.error("❌ خطأ في جلب الدرس:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // ✅ استخدام fetchLesson بعد تعريفها
  useEffect(() => {
    fetchLesson();
  }, [fetchLesson]);

  // حفظ تقدم المشاهدة كل 30 ثانية
  useEffect(() => {
    if (!user || !lesson || !videoRef.current) return;

    const interval = setInterval(() => {
      const currentTime = videoRef.current.currentTime;
      const duration = lesson.duration;
      const watchedPercent = (currentTime / duration) * 100;
      
      setProgress(watchedPercent);
      
      // حفظ في قاعدة البيانات
      api.LessonsAPI.saveProgress(lesson.id, Math.floor(currentTime), watchedPercent > 90);
    }, 30000);

    return () => clearInterval(interval);
  }, [user, lesson]);

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const response = await api.LessonsAPI.toggleLike(id);
    if (response.success) {
      setLiked(response.liked);
      setLesson(prev => ({ ...prev, likes_count: response.likesCount }));
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const response = await api.LessonsAPI.toggleFavorite(id);
    if (response.success) {
      setFavorited(response.favorited);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!newComment.trim()) return;

    const response = await api.LessonsAPI.addComment(id, newComment);
    if (response.success) {
      setComments([response.comment, ...comments]);
      setNewComment('');
    }
  };

  const getLevelText = (level) => {
    switch(level) {
      case 'beginner': return 'مبتدئ';
      case 'intermediate': return 'متوسط';
      case 'advanced': return 'متقدم';
      default: return level;
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${Math.floor((seconds % 60)).toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="lesson-loading">
        <div className="spinner"></div>
        <p>جاري تحميل الدرس...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="lesson-error">
        <div className="error-icon">😕</div>
        <h3>الدرس غير موجود</h3>
        <p>عذراً، لم نتمكن من العثور على هذا الدرس</p>
        <button onClick={() => navigate('/lessons')}>العودة للدروس</button>
      </div>
    );
  }

  return (
    <div className={`lesson-details-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="lesson-details-container">
        
        {/* الهيدر */}
        <div className="lesson-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <span>←</span> رجوع
          </button>
          <h1 title={lesson.title}>{lesson.title}</h1>
        </div>

        {/* مشغل الفيديو */}
        <div className="video-container">
          {lesson.video_type === 'youtube' ? (
            <iframe
              ref={videoRef}
              src={lesson.video_url}
              title={lesson.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <video
              ref={videoRef}
              src={lesson.video_url}
              controls
              className="video-player"
            ></video>
          )}

          {/* شريط التقدم */}
          {user && progress > 0 && (
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          )}
        </div>

        {/* معلومات الدرس */}
        <div className="lesson-info-section">
          <div className="lesson-stats">
            <span className="stat-item" title="المشاهدات">
              👁️ {lesson.views_count}
            </span>
            <span className="stat-item" title="الإعجابات">
              ❤️ {lesson.likes_count}
            </span>
            <span className="stat-item" title="التعليقات">
              💬 {comments.length}
            </span>
            <span className="stat-item" title="المدة">
              ⏱️ {formatDuration(lesson.duration)}
            </span>
            <span className={`stat-item level ${lesson.level}`}>
              {getLevelText(lesson.level)}
            </span>
          </div>

          <div className="lesson-actions">
            <button 
              className={`action-btn ${liked ? 'active' : ''}`}
              onClick={handleLike}
              title={liked ? 'إلغاء الإعجاب' : 'إعجاب'}
            >
              ❤️ {liked ? 'تم الإعجاب' : 'إعجاب'}
            </button>
            <button 
              className={`action-btn ${favorited ? 'active' : ''}`}
              onClick={handleFavorite}
              title={favorited ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            >
              ⭐ {favorited ? 'محفوظ' : 'حفظ'}
            </button>
            <button 
              className="action-btn"
              onClick={() => setShowComments(!showComments)}
            >
              💬 تعليقات ({comments.length})
            </button>
          </div>

          <p className="lesson-description">{lesson.description}</p>

          {/* معلومات المعلم */}
          {lesson.teacher_name && (
            <div className="teacher-card">
              <div className="teacher-avatar">
                {lesson.teacher_photo ? (
                  <img src={lesson.teacher_photo} alt={lesson.teacher_name} />
                ) : (
                  <div className="avatar-placeholder">👨‍🏫</div>
                )}
              </div>
              <div className="teacher-info">
                <h3>{lesson.teacher_name}</h3>
                <p className="teacher-specialization">{lesson.specialization || 'داعية'}</p>
                <p className="teacher-bio">{lesson.teacher_bio || ''}</p>
              </div>
            </div>
          )}
        </div>

        {/* التعليقات */}
        {showComments && (
          <div className="comments-section">
            <h3>💬 التعليقات</h3>
            
            {user && (
              <form onSubmit={handleAddComment} className="add-comment">
                <textarea
                  placeholder="اكتب تعليقك..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows="3"
                ></textarea>
                <button type="submit" disabled={!newComment.trim()}>
                  نشر التعليق
                </button>
              </form>
            )}

            <div className="comments-list">
              {comments.length > 0 ? (
                comments.map(comment => (
                  <div key={comment.id} className="comment">
                    <div className="comment-avatar">
                      {comment.user_photo ? (
                        <img src={comment.user_photo} alt={comment.user_name} />
                      ) : (
                        <div className="avatar-placeholder-small">
                          {comment.user_name?.charAt(0) || '👤'}
                        </div>
                      )}
                    </div>
                    <div className="comment-content">
                      <div className="comment-header">
                        <h4>{comment.user_name}</h4>
                        <span className="comment-date">
                          {new Date(comment.created_at).toLocaleDateString('ar-EG')}
                        </span>
                      </div>
                      <p>{comment.comment}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-comments">لا توجد تعليقات بعد</p>
              )}
            </div>
          </div>
        )}

        {/* دروس مقترحة */}
        {suggested.length > 0 && (
          <div className="suggested-section">
            <h3>📚 دروس مقترحة</h3>
            <div className="suggested-grid">
              {suggested.map(item => (
                <div 
                  key={item.id} 
                  className="suggested-card"
                  onClick={() => navigate(`/lesson/${item.id}`)}
                >
                  <h4>{item.title}</h4>
                  <p>{item.teacher_name || 'داعية'}</p>
                  <span className="suggested-duration">
                    ⏱️ {formatDuration(item.duration)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}