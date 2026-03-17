// src/pages/NotFound.jsx
import React from 'react';
import { useNavigate , Link } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="not-found-page">
      <div className="islamic-pattern"></div>
      
      <div className="not-found-container">
        <div className="not-found-content">
          {/* الهلال والنجمة */}
          <div className="islamic-symbol">
            <div className="crescent"></div>
            <div className="star"></div>
            <div className="star-2"></div>
          </div>

          {/* الرقم 404 بتصميم إسلامي */}
          <div className="error-code">
            <span className="code-4">٤</span>
            <span className="code-0">٠</span>
            <span className="code-4">٤</span>
          </div>

          <h1>الصفحة غير موجودة</h1>
          
          <div className="message-box">
            <p className="message-arabic">
              وَمَا أُوتِيتُم مِّنَ الْعِلْمِ إِلَّا قَلِيلًا
            </p>
            <p className="message-translation">
              "وما أوتيتم من العلم إلا قليلاً" (الإسراء: 85)
            </p>
          </div>

          <p className="description">
            عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
            <br />
            يمكنك العودة إلى الصفحة الرئيسية أو استكشاف أقسام الموقع الأخرى.
          </p>

          <div className="action-buttons">
            <button 
              className="home-btn"
              onClick={() => navigate('/')}
            >
              <span className="btn-icon">🏠</span>
              <span>الصفحة الرئيسية</span>
            </button>
            
            <button 
              className="back-btn"
              onClick={() => navigate(-1)}
            >
              <span className="btn-icon">🔙</span>
              <span>العودة للصفحة السابقة</span>
            </button>
          </div>

          {/* روابط سريعة */}
          <div className="quick-links">
            <h3>أو يمكنك زيارة:</h3>
            <div className="links-grid">
              <button onClick={() => navigate('/app')}>الرئيسية</button>
              <button onClick={() => navigate('/competitions')}>المسابقات</button>
              <button onClick={() => navigate('/friends')}>الأصدقاء</button>
              <button onClick={() => navigate('/nasheeds')}>الأناشيد</button>
              <button onClick={() => navigate('/leaderboard')}>المتصدرين</button>
              <button onClick={() => navigate('/daily-quiz')}>سؤال اليوم</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}