// src/pages/TeachersPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import './TeachersPage.css';

export default function TeachersPage() {
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();
  
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const response = await api.LessonsAPI.getTeachers();
      if (response.success) {
        setTeachers(response.teachers);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب المعلمين:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="teachers-loading">
        <div className="spinner"></div>
        <p>جاري تحميل المعلمين...</p>
      </div>
    );
  }

  return (
    <div className={`teachers-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="teachers-container">
        
        {/* الهيدر */}
        <div className="teachers-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <span>←</span> رجوع
          </button>
          <h1>
            <span className="header-icon">👨‍🏫</span>
            المعلمون
          </h1>
          <div className="header-count">{teachers.length} معلم</div>
        </div>

        {/* قائمة المعلمين */}
        {teachers.length === 0 ? (
          <div className="no-teachers">
            <div className="no-teachers-icon">👨‍🏫</div>
            <h3>لا يوجد معلمون</h3>
            <p>سيتم إضافة معلمين قريباً</p>
          </div>
        ) : (
          <div className="teachers-grid">
            {teachers.map(teacher => (
              <div 
                key={teacher.id} 
                className="teacher-card"
                onClick={() => navigate(`/teacher/${teacher.id}`)}
              >
                <div className="teacher-avatar">
                  {teacher.photo ? (
                    <img src={teacher.photo} alt={teacher.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {teacher.name?.charAt(0) || '👨‍🏫'}
                    </div>
                  )}
                </div>
                
                <div className="teacher-info">
                  <h3>{teacher.name}</h3>
                  <p className="teacher-specialization">{teacher.specialization}</p>
                  <p className="teacher-bio">{teacher.bio || 'لا يوجد وصف'}</p>
                  <div className="teacher-stats">
                    <span className="stat">
                      📚 {teacher.lessons_count || 0} درس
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