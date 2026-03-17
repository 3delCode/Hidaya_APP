// src/components/MobileMenu.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDarkMode } from "../context/DarkModeContext";
import DailyQuestion from "./DailyQuestion";
import Swal from "sweetalert2";
import "./MobileMenu.css";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ دالة التحقق من المصادقة
  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("خطأ في قراءة بيانات المستخدم:", error);
        setIsAuthenticated(false);
        setUser(null);
      }
    } else {
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  // ✅ التحقق من المصادقة عند التحميل وعند تغيير المسار
  useEffect(() => {
    checkAuth();
  }, [location]);

  // منع التمرير في الخلفية عند فتح الـ sidebar
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("sidebar-open");
      document.body.classList.remove("sidebar-closed");
    } else {
      document.body.classList.add("sidebar-closed");
      document.body.classList.remove("sidebar-open");
    }
    
    return () => {
      document.body.classList.remove("sidebar-open", "sidebar-closed");
    };
  }, [isOpen]);

  // إغلاق الـ sidebar عند تغيير المسار
  useEffect(() => {
    setIsOpen(false);
    setShowQuestion(false);
  }, [location.pathname]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleNavigation = (path) => {
    // المسارات التي تحتاج تسجيل دخول
    const protectedPaths = ['/app', '/profile', '/daily-quiz', '/competitions', '/friends', '/nasheeds', '/leaderboard'];
    
    if (!isAuthenticated && protectedPaths.some(p => path.includes(p))) {
      Swal.fire({
        icon: "warning",
        title: "❌ غير مصرح",
        text: "يجب تسجيل الدخول أولاً",
        confirmButtonText: "تسجيل الدخول",
        confirmButtonColor: "#d4af37",
        showCancelButton: true,
        cancelButtonText: "إلغاء",
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/login");
        }
      });
      setIsOpen(false);
      return;
    }
    
    navigate(path);
    setIsOpen(false);
    setShowQuestion(false);
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "تسجيل الخروج",
      text: "هل أنت متأكد من تسجيل الخروج؟",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d4af37",
      cancelButtonColor: "#dc3545",
      confirmButtonText: "نعم، تسجيل الخروج",
      cancelButtonText: "إلغاء",
      background: isDarkMode ? "#1a2a24" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      // مسح كل البيانات
      localStorage.clear();
      
      // تحديث الحالة
      setIsAuthenticated(false);
      setUser(null);
      setIsOpen(false);

      await Swal.fire({
        title: "✅ تم تسجيل الخروج",
        text: "نتمنى أن تعود قريباً",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
        background: isDarkMode ? "#1a2a24" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });

      navigate("/login", { replace: true });
    }
  };

  // إذا كان المستخدم في صفحة عامة والمينو مقفول، نرجع null
  const publicPages = ['/', '/login', '/signup', '/forgot-password'];
  if (publicPages.includes(location.pathname) && !isOpen) {
    return null;
  }

  return (
    <>
      {/* زر الترس - يظهر في كل الصفحات */}
      <button 
        className={`gear-button ${isAuthenticated ? '' : 'public-page'}`} 
        onClick={toggleMenu} 
        aria-label="القائمة"
      >
        ⚙️
      </button>

      {/* Overlay للشاشة */}
      <div
        className={`overlay ${isOpen ? "active" : ""}`}
        onClick={toggleMenu}
      ></div>

      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <h3>
            <span className="logo-icon">✨</span>
            هداية
          </h3>
          <button className="close-button" onClick={toggleMenu}>
            ✕
          </button>
        </div>

        {/* معلومات المستخدم - تظهر فقط إذا كان مسجل دخول */}
        {isAuthenticated && user && (
          <div className="user-info">
            <div className="user-avatar">
              {user.photo ? (
                <img src={user.photo} alt={user.name} />
              ) : (
                <span className="avatar-emoji">👤</span>
              )}
            </div>
            <div className="user-details">
              <p className="user-name">{user.name || "مستخدم"}</p>
              <p className="user-email">{user.email || ""}</p>
              {user.role === "admin" && (
                <span className="admin-badge">مدير</span>
              )}
            </div>
          </div>
        )}

        {/* روابط الميزات */}
        <div className="menu-links">
          <h4>✨ الميزات</h4>

          <button className="feature-btn" onClick={() => handleNavigation("/app")}>
            <span className="emoji">🏠</span> الرئيسية
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/profile")}>
            <span className="emoji">👤</span> الملف الشخصي
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/competitions")}>
            <span className="emoji">🏆</span> المسابقات
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/friends")}>
            <span className="emoji">👥</span> الأصدقاء
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/nasheeds")}>
            <span className="emoji">🎵</span> الأناشيد
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/islamic-calendar")}>
            <span className="emoji">📅</span> التقويم الهجري
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/prayer-times")}>
            <span className="emoji">🕌</span> مواقيت الصلاة
          </button>
          <button className="feature-btn" onClick={() => handleNavigation("/lessons")}>
            <span className="emoji">📚</span> الدروس الدينيه
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/leaderboard")}>
            <span className="emoji">📊</span> المتصدرين
          </button>

          <button className="feature-btn" onClick={() => handleNavigation("/contact-us")}>
            <span className="emoji">📞</span> تواصل معنا
          </button>
        </div>

        {/* الإعدادات */}
        <div className="settings-section">
          <h4>⚙️ الإعدادات</h4>

          <button className="setting-btn" onClick={toggleDarkMode}>
            <span>{isDarkMode ? "☀️" : "🌙"}</span>
            {isDarkMode ? "الوضع النهاري" : "الوضع الليلي"}
          </button>

          {isAuthenticated ? (
            <button className="setting-btn logout-btn" onClick={handleLogout}>
              <span>🚪</span> تسجيل الخروج
            </button>
          ) : (
            <>
              <button 
                className="setting-btn login-btn" 
                onClick={() => handleNavigation("/login")}
              >
                <span>🔑</span> تسجيل الدخول
              </button>
              <button 
                className="setting-btn signup-btn" 
                onClick={() => handleNavigation("/signup")}
              >
                <span>📝</span> إنشاء حساب
              </button>
            </>
          )}
        </div>

        {/* تذييل */}
        <div className="sidebar-footer">
          <p>هداية - مجتمع إسلامي آمن</p>
          <p className="ramadan-message">🌙 رمضان كريم 1447</p>
          <p className="version">الإصدار 2.0.0</p>
        </div>
      </div>

      {/* نافذة سؤال اليوم */}
      {showQuestion && (
        <div className="daily-question-modal">
          <div className="modal-overlay" onClick={() => setShowQuestion(false)}></div>
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowQuestion(false)}>
              ✕
            </button>
            <DailyQuestion onClose={() => setShowQuestion(false)} />
          </div>
        </div>
      )}
    </>
  );
}