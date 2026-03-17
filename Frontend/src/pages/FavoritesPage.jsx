// src/pages/FavoritesPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import './FavoritesPage.css';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchFavorites();
  }, [user]);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const response = await api.LessonsAPI.getFavorites();
      if (response.success) {
        setFavorites(response.favorites);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب المفضلة:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (lessonId, e) => {
    e.stopPropagation();
    try {
      const response = await api.LessonsAPI.toggleFavorite(lessonId);
      if (response.success) {
        setFavorites(prev => prev.filter(f => f.id !== lessonId));
      }
    } catch (error) {
      console.error("❌ خطأ في إزالة المفضلة:", error);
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
      <div className="favorites-loading">
        <div className="spinner"></div>
        <p>جاري تحميل الدروس المحفوظة...</p>
      </div>
    );
  }

  return (
    <div className={`favorites-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="favorites-container">
        
        {/* الهيدر */}
        <div className="favorites-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <span>←</span> رجوع
          </button>
          <h1>
            <span className="header-icon">⭐</span>
            الدروس المحفوظة
          </h1>
          <div className="header-count">{favorites.length} درس</div>
        </div>

        {/* قائمة الدروس المحفوظة */}
        {favorites.length === 0 ? (
          <div className="no-favorites">
            <div className="no-favorites-icon">⭐</div>
            <h3>لا توجد دروس محفوظة</h3>
            <p>قم بحفظ الدروس التي تعجبك لتظهر هنا</p>
            <button 
              className="browse-lessons-btn"
              onClick={() => navigate('/lessons')}
            >
              استعراض الدروس
            </button>
          </div>
        ) : (
          <div className="favorites-grid">
            {favorites.map(lesson => (
              <div 
                key={lesson.id} 
                className="favorite-card"
                onClick={() => navigate(`/lesson/${lesson.id}`)}
              >
                <div className="favorite-thumbnail">
                  {lesson.thumbnail ? (
                    <img src={lesson.thumbnail} alt={lesson.title} />
                  ) : (
                    <div className="thumbnail-placeholder">📚</div>
                  )}
                  <span className="favorite-duration">
                    ⏱️ {formatDuration(lesson.duration)}
                  </span>
                  <button 
                    className="remove-favorite"
                    onClick={(e) => handleRemoveFavorite(lesson.id, e)}
                    title="إزالة من المفضلة"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="favorite-info">
                  <h3 title={lesson.title}>{lesson.title}</h3>
                  <p className="favorite-teacher">
                    👨‍🏫 {lesson.teacher_name || 'داعية'}
                  </p>
                  <div className="favorite-meta">
                    <span className="meta-item">
                      👁️ {lesson.views_count}
                    </span>
                    <span className={`level-badge ${lesson.level}`}>
                      {getLevelText(lesson.level)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}