// src/pages/TeacherDetailsPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import './TeacherDetailsPage.css';

export default function TeacherDetailsPage() {
  const { teacherId } = useParams();
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();
  
  const [teacher, setTeacher] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherData();
  }, [teacherId]);

  const fetchTeacherData = async () => {
    try {
      setLoading(true);
      
      // جلب دروس المعلم
      const lessonsRes = await api.LessonsAPI.getTeacherLessons(teacherId);
      
      // ملاحظة: نحتاج API إضافي لجلب بيانات المعلم
      // افتراضياً نستخدم أول درس لجلب اسم المعلم
      if (lessonsRes.success && lessonsRes.lessons.length > 0) {
        setLessons(lessonsRes.lessons);
        setTeacher({
          id: teacherId,
          name: lessonsRes.lessons[0].teacher_name,
          // باقي البيانات هتتضاف من API المعلمين لو موجود
        });
      }
    } catch (error) {
      console.error("❌ خطأ في جلب بيانات المعلم:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours} ساعة ${minutes > 0 ? `${minutes} دقيقة` : ''}`;
    }
    return `${minutes} دقيقة`;
  };

  const getLevelText = (level) => {
    switch(level) {
      case 'beginner': return 'مبتدئ';
      case 'intermediate': return 'متوسط';
      case 'advanced': return 'متقدم';
      default: return level;
    }
  };

  if (loading) {
    return (
      <div className="teacher-loading">
        <div className="spinner"></div>
        <p>جاري تحميل بيانات المعلم...</p>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="teacher-error">
        <div className="error-icon">😕</div>
        <h3>المعلم غير موجود</h3>
        <button onClick={() => navigate('/teachers')}>العودة للمعلمين</button>
      </div>
    );
  }

  return (
    <div className={`teacher-details-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="teacher-details-container">
        
        {/* الهيدر */}
        <div className="teacher-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <span>←</span> رجوع
          </button>
          <h1>{teacher.name}</h1>
        </div>

        {/* معلومات المعلم */}
        <div className="teacher-profile">
          <div className="teacher-avatar-large">
            {teacher.photo ? (
              <img src={teacher.photo} alt={teacher.name} />
            ) : (
              <div className="avatar-placeholder-large">
                {teacher.name?.charAt(0) || '👨‍🏫'}
              </div>
            )}
          </div>
          
          <div className="teacher-bio-section">
            <h2>{teacher.name}</h2>
            <p className="teacher-specialization">{teacher.specialization || 'داعية إسلامي'}</p>
            <p className="teacher-bio-text">
              {teacher.bio || 'لا توجد سيرة ذاتية متاحة'}
            </p>
            <div className="teacher-stats">
              <div className="stat-item">
                <span className="stat-icon">📚</span>
                <span className="stat-value">{lessons.length}</span>
                <span className="stat-label">درس</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">👁️</span>
                <span className="stat-value">
                  {lessons.reduce((acc, l) => acc + l.views_count, 0)}
                </span>
                <span className="stat-label">مشاهدة</span>
              </div>
              <div className="stat-item">
                <span className="stat-icon">❤️</span>
                <span className="stat-value">
                  {lessons.reduce((acc, l) => acc + l.likes_count, 0)}
                </span>
                <span className="stat-label">إعجاب</span>
              </div>
            </div>
          </div>
        </div>

        {/* دروس المعلم */}
        <div className="teacher-lessons-section">
          <h3>📚 دروس {teacher.name}</h3>
          
          {lessons.length === 0 ? (
            <p className="no-lessons">لا توجد دروس لهذا المعلم بعد</p>
          ) : (
            <div className="teacher-lessons-grid">
              {lessons.map(lesson => (
                <div 
                  key={lesson.id} 
                  className="lesson-card"
                  onClick={() => navigate(`/lesson/${lesson.id}`)}
                >
                  <div className="lesson-thumbnail">
                    {lesson.thumbnail ? (
                      <img src={lesson.thumbnail} alt={lesson.title} />
                    ) : (
                      <div className="thumbnail-placeholder">📚</div>
                    )}
                    <span className="lesson-duration">
                      ⏱️ {formatDuration(lesson.duration)}
                    </span>
                    <span className={`lesson-level ${lesson.level}`}>
                      {getLevelText(lesson.level)}
                    </span>
                  </div>
                  
                  <div className="lesson-info">
                    <h4 title={lesson.title}>{lesson.title}</h4>
                    <div className="lesson-meta">
                      <span>👁️ {lesson.views_count}</span>
                      <span>❤️ {lesson.likes_count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}