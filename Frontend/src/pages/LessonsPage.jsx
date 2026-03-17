// src/pages/LessonsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import './LessonsPage.css';

export default function LessonsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  
  const [lessons, setLessons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    level: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    pages: 1,
    limit: 12
  });

  useEffect(() => {
    fetchCategories();
    fetchLessons();
  }, []);

  useEffect(() => {
    fetchLessons();
  }, [filters.category, filters.level, pagination.page]);

  const fetchCategories = async () => {
    try {
      const response = await api.LessonsAPI.getCategories();
      if (response.success) {
        setCategories(response.categories);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب التصنيفات:", error);
    }
  };

  const fetchLessons = async () => {
    try {
      setLoading(true);
      const response = await api.LessonsAPI.getLessons({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      
      if (response.success) {
        setLessons(response.lessons);
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages
        }));
      }
    } catch (error) {
      console.error("❌ خطأ في جلب الدروس:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchLessons();
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getLevelText = (level) => {
    switch(level) {
      case 'beginner': return 'مبتدئ';
      case 'intermediate': return 'متوسط';
      case 'advanced': return 'متقدم';
      default: return level;
    }
  };

  const getLevelClass = (level) => {
    switch(level) {
      case 'beginner': return 'level-beginner';
      case 'intermediate': return 'level-intermediate';
      case 'advanced': return 'level-advanced';
      default: return '';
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

  return (
    <div className={`lessons-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="lessons-container">
        
        {/* الهيدر */}
        <div className="lessons-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <span>←</span> رجوع
          </button>
          <h1>
            <span className="header-icon">📚</span>
            الدروس الدينية
          </h1>
          {user && (
            <button 
              className="favorites-btn"
              onClick={() => navigate('/lessons/favorites')}
              title="الدروس المحفوظة"
            >
              ⭐
            </button>
          )}
        </div>

        {/* شريط البحث والفلترة */}
        <div className="lessons-filters">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="🔍 ابحث عن درس..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            />
            <button type="submit">بحث</button>
          </form>

          <div className="filter-controls">
            <select 
              value={filters.category} 
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="filter-select"
            >
              <option value="">كل التصنيفات</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name} ({cat.lessons_count})
                </option>
              ))}
            </select>

            <select 
              value={filters.level} 
              onChange={(e) => handleFilterChange('level', e.target.value)}
              className="filter-select"
            >
              <option value="">كل المستويات</option>
              <option value="beginner">🟢 مبتدئ</option>
              <option value="intermediate">🟡 متوسط</option>
              <option value="advanced">🔴 متقدم</option>
            </select>
          </div>
        </div>

        {/* حالة التحميل */}
        {loading && (
          <div className="lessons-loading">
            <div className="spinner"></div>
            <p>جاري تحميل الدروس...</p>
          </div>
        )}

        {/* قائمة الدروس */}
        {!loading && (
          <>
            {lessons.length === 0 ? (
              <div className="no-lessons">
                <div className="no-lessons-icon">📚</div>
                <h3>لا توجد دروس</h3>
                <p>لم نجد أي دروس تطابق بحثك</p>
                <button 
                  className="reset-filters-btn"
                  onClick={() => {
                    setFilters({ category: '', level: '', search: '' });
                    setPagination(prev => ({ ...prev, page: 1 }));
                  }}
                >
                  إعادة تعيين الفلترة
                </button>
              </div>
            ) : (
              <>
                <div className="lessons-grid">
                  {lessons.map(lesson => (
                    <div 
                      key={lesson.id} 
                      className="lesson-card"
                      onClick={() => navigate(`/lessons/${lesson.id}`)}
                    >
                      <div className="lesson-thumbnail">
                        {lesson.thumbnail ? (
                          <img src={lesson.thumbnail} alt={lesson.title} />
                        ) : (
                          <div className="thumbnail-placeholder">
                            <span>{lesson.category_icon || '📚'}</span>
                          </div>
                        )}
                        <span className="lesson-duration">
                          ⏱️ {formatDuration(lesson.duration)}
                        </span>
                        <span className={`lesson-level ${getLevelClass(lesson.level)}`}>
                          {getLevelText(lesson.level)}
                        </span>
                      </div>
                      
                      <div className="lesson-info">
                        <h3 title={lesson.title}>{lesson.title}</h3>
                        <p className="lesson-teacher">
                          👨‍🏫 {lesson.teacher_name || 'داعية'}
                        </p>
                        <div className="lesson-meta">
                          <span className="meta-item" title="عدد المشاهدات">
                            👁️ {lesson.views_count}
                          </span>
                          <span className="meta-item" title="الإعجابات">
                            ❤️ {lesson.likes_count}
                          </span>
                          <span className="meta-item" title="التعليقات">
                            💬 {lesson.comments_count || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* أزرار التنقل بين الصفحات */}
                {pagination.pages > 1 && (
                  <div className="pagination">
                    <button 
                      className="pagination-btn"
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                      disabled={pagination.page === 1}
                    >
                      ←
                    </button>
                    
                    <span className="pagination-info">
                      صفحة {pagination.page} من {pagination.pages}
                    </span>
                    
                    <button 
                      className="pagination-btn"
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                      disabled={pagination.page === pagination.pages}
                    >
                      →
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}