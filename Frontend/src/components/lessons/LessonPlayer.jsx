// src/components/lessons/LessonPlayer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDarkMode } from '../../context/DarkModeContext';
import api from '../../services/api';
import './LessonPlayer.css';

export default function LessonPlayer({ lesson }) {
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);

  // حفظ تقدم المشاهدة كل 30 ثانية
  useEffect(() => {
    if (!user || !lesson) return;

    const interval = setInterval(() => {
      if (videoRef.current) {
        const currentTime = videoRef.current.currentTime;
        api.saveLessonProgress(lesson.id, Math.floor(currentTime));
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [user, lesson]);

  return (
    <div className={`lesson-player-container ${isDarkMode ? 'dark-mode' : ''}`}>
      
      {/* مشغل الفيديو */}
      <div className="video-wrapper">
        <iframe
          ref={videoRef}
          src={lesson.video_url}
          title={lesson.title}
          frameBorder="0"
          allowFullScreen
          className="lesson-video"
        ></iframe>
      </div>

      {/* معلومات الدرس */}
      <div className="lesson-info">
        <h1>{lesson.title}</h1>
        <div className="lesson-meta">
          <span className="category">{lesson.category_name}</span>
          <span className="level">{lesson.level === 'beginner' ? 'مبتدئ' : 
                                    lesson.level === 'intermediate' ? 'متوسط' : 'متقدم'}</span>
          <span className="views">👁️ {lesson.views_count} مشاهدة</span>
          <span className="duration">⏱️ {Math.floor(lesson.duration / 60)} دقيقة</span>
        </div>

        <p className="lesson-description">{lesson.description}</p>

        {/* أزرار التفاعل */}
        <div className="lesson-actions">
          <button className={`action-btn like ${liked ? 'liked' : ''}`}>
            ❤️ {lesson.likes_count}
          </button>
          <button className="action-btn" onClick={() => setShowComments(!showComments)}>
            💬 تعليقات
          </button>
          <button className="action-btn">⭐ حفظ</button>
          <button className="action-btn">↗️ مشاركة</button>
        </div>

        {/* معلومات المعلم */}
        {lesson.teacher && (
          <div className="teacher-info">
            <img src={lesson.teacher.photo || '/default-avatar.png'} alt={lesson.teacher.name} />
            <div>
              <h3>{lesson.teacher.name}</h3>
              <p>{lesson.teacher.specialization}</p>
            </div>
          </div>
        )}
      </div>

      {/* التعليقات */}
      {showComments && <LessonComments lessonId={lesson.id} />}
    </div>
  );
}