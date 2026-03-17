// src/pages/UserStats.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import Swal from 'sweetalert2';
import './UserStats.css';

export default function UserStats() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const { isDarkMode } = useDarkMode();
  
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    postsCount: 0,
    friendsCount: 0,
    competitionsCount: 0,
    totalScore: 0,
    avgScore: 0,
    bestScore: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('stats');

  useEffect(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      const userResponse = await api.getUserProfile(userId);
      if (userResponse.success) {
        setUser(userResponse.user);
      }

      const statsResponse = await api.getUserStats(userId);
      if (statsResponse.success) {
        setStats(statsResponse.stats);
      }

    } catch (error) {
      console.error("❌ خطأ:", error);
      setError("فشل تحميل البيانات");
      
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "فشل تحميل بيانات المستخدم",
        confirmButtonColor: "#d4af37",
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ التحقق من صلاحية التعديل
  const isOwnProfile = currentUser?.id === parseInt(userId);
  const isAdmin = currentUser?.role === 'admin';
  const canEdit = isOwnProfile || isAdmin; // الأدمن أو صاحب الحساب

  const formatDate = (dateString) => {
    if (!dateString) return 'غير محدد';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'غير محدد';
      return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'غير محدد';
    }
  };

  if (loading) {
    return (
      <div className="stats-loading">
        <div className="loading-spinner"></div>
        <p>جاري تحميل الملف الشخصي...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="stats-error">
        <div className="error-icon">😕</div>
        <h3>عذراً!</h3>
        <p>{error || "المستخدم غير موجود"}</p>
        <button onClick={() => navigate(-1)}>العودة للخلف</button>
      </div>
    );
  }

  return (
    <div className={`stats-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="stats-wrapper">
        
        {/* الهيدر مع الخلفية */}
        <div className="stats-cover">
          <div className="cover-overlay"></div>
          <button className="back-button" onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            رجوع
          </button>
          
          {/* ✅ زر التعديل يظهر فقط للأدمن أو صاحب الحساب */}
          {canEdit && (
            <button className="edit-profile-btn" onClick={() => navigate('/profile')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/>
              </svg>
              تعديل الملف
            </button>
          )}

          {/* ✅ لو المستخدم مش صاحب الحساب ومش أدمن، نعرض أيقونة معلومات فقط */}
          {!canEdit && (
            <div className="view-only-badge">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4M12 8h.01"/>
              </svg>
              عرض فقط
            </div>
          )}
        </div>

        {/* محتوى البروفايل */}
        <div className="profile-content">
          
          {/* الصورة الشخصية */}
          <div className="profile-avatar-section">
            <div className="avatar-frame">
              {user.photo ? (
                <img src={user.photo} alt={user.name} className="profile-avatar" />
              ) : (
                <div className="avatar-placeholder">
                  {user.name?.charAt(0) || '👤'}
                </div>
              )}
            </div>

            {/* ✅ إظهار شارة الأدمن لو المستخدم أدمن */}
            {user.role === 'admin' && (
              <div className="admin-badge-overlay">
                <span className="admin-icon">👑</span>
              </div>
            )}
          </div>

          {/* معلومات المستخدم */}
          <div className="profile-info-section">
            <div className="name-with-badge">
              <h1 className="profile-name">{user.name}</h1>
              {user.role === 'admin' && (
                <span className="admin-tag">أدمن</span>
              )}
            </div>
            
            {user.bio && <p className="profile-bio">{user.bio}</p>}
            
            <div className="profile-details">
              {user.email && (
                <div className="detail-item">
                  <span className="detail-icon">📧</span>
                  <span className="detail-text">{user.email}</span>
                </div>
              )}
              
              {user.phone && (
                <div className="detail-item">
                  <span className="detail-icon">📱</span>
                  <span className="detail-text">{user.phone}</span>
                </div>
              )}
              
              <div className="detail-item">
                <span className="detail-icon">📅</span>
                <span className="detail-text">عضو منذ {formatDate(user.created_at)}</span>
              </div>
            </div>

            {/* شارة العضوية */}
            <div className="membership-badge">
              <span className="badge-icon">⭐</span>
              <span className="badge-text">
                {user.role === 'admin' ? 'مدير' : 'عضو عادي'}
              </span>
            </div>
          </div>
        </div>

        {/* إحصائيات سريعة - بطاقات أنيقة */}
        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <span className="stat-label">المنشورات</span>
              <span className="stat-value">{stats.postsCount}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <span className="stat-label">الأصدقاء</span>
              <span className="stat-value">{stats.friendsCount}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-content">
              <span className="stat-label">المسابقات</span>
              <span className="stat-value">{stats.competitionsCount}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💎</div>
            <div className="stat-content">
              <span className="stat-label">إجمالي النقاط</span>
              <span className="stat-value">{stats.totalScore}</span>
            </div>
          </div>
        </div>

        {/* التبويبات */}
        <div className="stats-tabs-container">
          <button 
            className={`stats-tab ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            📊 إحصائيات متقدمة
          </button>
          <button 
            className={`stats-tab ${activeTab === 'competitions' ? 'active' : ''}`}
            onClick={() => setActiveTab('competitions')}
          >
            🏆 نتائج المسابقات
          </button>
          <button 
            className={`stats-tab ${activeTab === 'achievements' ? 'active' : ''}`}
            onClick={() => setActiveTab('achievements')}
          >
            🎖️ الإنجازات
          </button>
        </div>

        {/* محتوى التبويبات */}
        <div className="tabs-content">
          {activeTab === 'stats' && (
            <div className="advanced-stats">
              <div className="stats-row">
                <div className="stats-box">
                  <h3>متوسط النقاط</h3>
                  <div className="stats-big-number">{stats.avgScore}</div>
                  <div className="stats-trend">📈 من أصل 100</div>
                </div>
                <div className="stats-box">
                  <h3>أفضل نتيجة</h3>
                  <div className="stats-big-number">{stats.bestScore}</div>
                  <div className="stats-trend">🏆 رقم قياسي</div>
                </div>
              </div>

              <div className="progress-section">
                <h3>نسبة المشاركة</h3>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar-fill" 
                    style={{ 
                      width: `${stats.competitionsCount > 0 
                        ? Math.min(100, Math.round((stats.competitionsCount / 10) * 100)) 
                        : 0}%` 
                    }}
                  ></div>
                </div>
                <div className="progress-stats">
                  <span>شارك في {stats.competitionsCount} مسابقات</span>
                  <span>من أصل 10 مسابقات</span>
                </div>
              </div>

              <div className="stats-grid-mini">
                <div className="mini-stat">
                  <span className="mini-label">أيام النشاط</span>
                  <span className="mini-value">١٢٤</span>
                </div>
                <div className="mini-stat">
                  <span className="mini-label">التقييم</span>
                  <span className="mini-value">🌟 ٤.٨</span>
                </div>
                <div className="mini-stat">
                  <span className="mini-label">المستوى</span>
                  <span className="mini-value">متقدم</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'competitions' && (
            <div className="competitions-tab">
              {stats.competitionsCount > 0 ? (
                <div className="competitions-list">
                  <p>قريباً...</p>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🏆</div>
                  <h4>لا توجد مشاركات</h4>
                  <p>لم يشارك هذا المستخدم في أي مسابقة بعد</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="achievements-tab">
              <div className="empty-state">
                <div className="empty-icon">🎖️</div>
                <h4>لا توجد إنجازات</h4>
                <p>سيعرض هنا إنجازات المستخدم قريباً</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}