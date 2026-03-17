// src/pages/LandingPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  // ✅ قراءة الحالة المحفوظة - بدون افتراضي ليلي
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem("landingDarkMode");
    console.log("📦 قراءة من localStorage:", savedMode);

    if (savedMode === null) {
      localStorage.setItem("landingDarkMode", "false");
      return false;
    }
    return savedMode === "true";
  });

  // ✅ مميزات التطبيق
  const features = [
    {
      icon: "🕌",
      title: "مواقيت الصلاة",
      desc: "مواقيت دقيقة مع إشعارات الأذان وإمكانية اختيار طريقة الحساب",
    },
    {
      icon: "📖",
      title: "القرآن الكريم",
      desc: "استمع للسور بصوت كبار القراء مع إمكانية التكرار والعشوائية",
    },
    {
      icon: "🎵",
      title: "الأناشيد",
      desc: "مجموعة مميزة من الأناشيد الإسلامية الهادئة",
    },
    {
      icon: "❓",
      title: "سؤال اليوم",
      desc: "سؤال ديني يومي مع شرح وتبيين الإجابة الصحيحة",
    },
    {
      icon: "🏆",
      title: "المسابقات",
      desc: "مسابقات دينية بمستويات مختلفة ونقاط وإنجازات",
    },
    {
      icon: "📚",
      title: "معلومات دينية",
      desc: "موسوعة معلومات إسلامية في شتى المجالات",
    },
    {
      icon: "📅",
      title: "التقويم الهجري",
      desc: "تحويل التاريخ ومعرفة المناسبات الإسلامية",
    },
    {
      icon: "🌙",
      title: "الوضع الليلي",
      desc: "وضع مريح للعين للاستخدام الليلي",
    },
  ];

  // ✅ خطوات استخدام التطبيق
  const steps = [
    { num: "١", title: "سجل حساب جديد", desc: "إنشاء حساب مجاني خلال دقيقة" },
    { num: "٢", title: "اختر ما تريد", desc: "تصفح المميزات واختر ما يناسبك" },
    { num: "٣", title: "ابدأ الرحلة", desc: "استمتع بالمحتوى الإسلامي الهادف" },
  ];

  // ✅ تطبيق الوضع الليلي/النهاري
  useEffect(() => {
    console.log("🔄 تغيير الوضع إلى:", isDarkMode ? "ليلي" : "نهاري");

    if (isDarkMode) {
      document.documentElement.classList.add("dark-mode");
      document.body.classList.add("dark-mode");
      localStorage.setItem("landingDarkMode", "true");
    } else {
      document.documentElement.classList.remove("dark-mode");
      document.body.classList.remove("dark-mode");
      localStorage.setItem("landingDarkMode", "false");
    }
  }, [isDarkMode]);

  // ✅ التحقق عند التحميل الأول
  // ✅ تطبيق الوضع الليلي/النهاري
useEffect(() => {
  console.log("🔄 تغيير الوضع إلى:", isDarkMode ? "ليلي" : "نهاري");

  if (isDarkMode) {
    document.documentElement.classList.add("dark-mode");
    localStorage.setItem("landingDarkMode", "true");
  } else {
    document.documentElement.classList.remove("dark-mode");
    localStorage.setItem("landingDarkMode", "false");
  }
}, [isDarkMode]);

// ✅ التحقق عند التحميل الأول
useEffect(() => {
  const savedMode = localStorage.getItem("landingDarkMode");
  console.log("🔍 التحقق عند التحميل:", savedMode);

  if (savedMode === "true") {
    document.documentElement.classList.add("dark-mode");
    setIsDarkMode(true);
  } else {
    document.documentElement.classList.remove("dark-mode");
    setIsDarkMode(false);
  }

  if (savedMode === null) {
    localStorage.setItem("landingDarkMode", "false");
    setIsDarkMode(false);
  }
}, []);

  // تأثير ظهور العناصر عند التمرير
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          }
        });
      },
      { threshold: 0.1 },
    );

    document.querySelectorAll(".fade-up").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // إغلاق الموبايل منيو
  const handleNavClick = () => {
    setMenuOpen(false);
  };

  // تبديل الوضع الليلي/النهاري
  const toggleDarkMode = () => {
    setIsDarkMode((prevMode) => !prevMode);
  };

  // منع التمرير خلف الـ overlay
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [menuOpen]);

  // دالة تسجيل الخروج
  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className={`landing-page ${isDarkMode ? "dark" : ""}`}>
      {/* Overlay (طبقة الضباب) */}
      <div
        className={`overlay ${menuOpen ? "active" : ""}`}
        onClick={handleNavClick}
      ></div>

      {/* الهيدر مع Hamburger Menu وزر الوضع الليلي */}
      <header className="landing-header">
        <div className="header-container">
          {/* Logo احترافي */}
          <div className="logo-container">
            <div className="logo-islamic">
              <div className="mosque-dome"></div>
              <div className="mosque-minaret"></div>
              <div className="crescent"></div>
              <div className="book-icon">📖</div>
              <div className="logo-glow"></div>
            </div>
            <div className="logo-text-wrapper">
              <span className="logo-main">هداية</span>
              <span className="logo-sub">مجتمع إسلامي آمن</span>
            </div>
          </div>

          {/* Hamburger Icon */}
          <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`bar ${menuOpen ? "open" : ""}`}></span>
            <span className={`bar ${menuOpen ? "open" : ""}`}></span>
            <span className={`bar ${menuOpen ? "open" : ""}`}></span>
          </div>

          {/* Navigation Links */}
          {/* Navigation Links للموبايل */}
          <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
            <a href="#features" onClick={handleNavClick}>
              المميزات
            </a>
            <a href="#about" onClick={handleNavClick}>
              عن التطبيق
            </a>
            <a href="#contact" onClick={handleNavClick}>
              تواصل معنا
            </a>

            {/* ✅ عرض المحتوى حسب حالة تسجيل الدخول في الموبايل */}
            {isAuthenticated ? (
              <div className="mobile-user-menu">
                <div
                  className="mobile-user-info"
                  onClick={() => {
                    navigate("/profile");
                    handleNavClick();
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <div className="mobile-user-avatar">
                    {user?.photo ? (
                      <img src={user.photo} alt={user.name} />
                    ) : (
                      <div className="mobile-avatar-placeholder">
                        {user?.name?.charAt(0) || "👤"}
                      </div>
                    )}
                  </div>
                  <span className="mobile-user-name">{user?.name}</span>
                </div>
                <button
                  className="mobile-logout-btn"
                  onClick={() => {
                    handleLogout();
                    handleNavClick();
                  }}
                >
                  تسجيل خروج
                </button>
              </div>
            ) : (
              <>
                <button
                  className="mobile-login-btn"
                  onClick={() => {
                    navigate("/login");
                    handleNavClick();
                  }}
                >
                  تسجيل الدخول
                </button>
                <button
                  className="mobile-signup-btn"
                  onClick={() => {
                    navigate("/signup");
                    handleNavClick();
                  }}
                >
                  إنشاء حساب
                </button>
              </>
            )}
          </nav>

          {/* Desktop Buttons مع زر الوضع الليلي */}
          <div className="header-buttons desktop-only">
            <button
              className="dark-mode-toggle"
              onClick={toggleDarkMode}
              title={isDarkMode ? "الوضع النهاري" : "الوضع الليلي"}
            >
              {isDarkMode ? "☀️" : "🌙"}
            </button>

            {/* عرض المحتوى حسب حالة تسجيل الدخول في الديسكتوب */}
            {isAuthenticated ? (
              <div className="desktop-user-menu">
                <div
                  className="user-profile-preview"
                  onClick={() => navigate("/profile")}
                >
                  <div className="user-avatar-small">
                    {user?.photo ? (
                      <img src={user.photo} alt={user.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user?.name?.charAt(0) || "👤"}
                      </div>
                    )}
                  </div>
                  {/* ✅ اسم واحد فقط */}
                  <span className="user-name">{user?.name}</span>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                  تسجيل خروج
                </button>
              </div>
            ) : (
              <>
                <button
                  className="login-btn"
                  onClick={() => navigate("/login")}
                >
                  تسجيل الدخول
                </button>
                <button
                  className="signup-btn"
                  onClick={() => navigate("/signup")}
                >
                  إنشاء حساب
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* القسم الرئيسي (Hero) */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content fade-up">
            <h1>
              <span className="hero-highlight">هداية</span>
              <br />
              مجتمع إسلامي آمن
            </h1>
            <p className="hero-description">
              تطبيق إسلامي شامل يجمع بين القرآن والأناشيد والأذكار والمسابقات في
              بيئة تحترم قيمك وتلبي احتياجاتك الدينية
            </p>

            {/* أزرار تسجيل الدخول وإنشاء حساب في القسم الرئيسي */}
            {!isAuthenticated ? (
              <div className="hero-buttons">
                <button
                  className="primary-btn"
                  onClick={() => navigate("/signup")}
                >
                  ابدأ الآن مجاناً
                </button>
                <button
                  className="secondary-btn"
                  onClick={() => navigate("/login")}
                >
                  تسجيل الدخول
                </button>
              </div>
            ) : (
              <div className="hero-buttons">
                <button
                  className="primary-btn"
                  onClick={() => navigate("/profile")}
                >
                  اذهب إلى ملفي الشخصي
                </button>
              </div>
            )}

            {/* أزرار المتاجر تحت أزرار تسجيل الدخول */}
            <div className="store-badges">
              <a href="#" className="store-button google-play">
                <span className="store-icon"></span>
                <span className="store-text">
                  <span className="store-small">GET IT ON</span>
                  <span className="store-big">Google Play</span>
                </span>
              </a>
              <a href="#" className="store-button app-store">
                <span className="store-icon"></span>
                <span className="store-text">
                  <span className="store-small">Download on the</span>
                  <span className="store-big">App Store</span>
                </span>
              </a>
            </div>
          </div>

          {/* Mockup الهاتف */}
          <div className="hero-image fade-up">
            <div className="phone-mockup">
              <div className="mockup-screen">
                <div className="mockup-content">
                  <div className="mockup-logo-container">
                    <div className="mockup-logo-islamic">
                      <div className="mockup-mosque-dome"></div>
                      <div className="mockup-mosque-minaret"></div>
                      <div className="mockup-crescent"></div>
                      <div className="mockup-book-icon">📖</div>
                    </div>
                    <div className="mockup-logo-text-wrapper">
                      <span className="mockup-logo-main">هداية</span>
                    </div>
                  </div>

                  <div className="mockup-description">
                    <p className="mockup-title">مجتمع إسلامي آمن</p>
                  </div>

                  <div className="mockup-download-btn">
                    <span className="mockup-btn-icon">📲</span>
                    <span className="mockup-btn-text">قم بالتحميل الآن</span>
                  </div>

                  <div className="mockup-stars">
                    <span>✨</span>
                    <span>✨</span>
                    <span>✨</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* قسم المميزات (features) */}
      <section id="features" className="features-section">
        <div className="section-container">
          <h2 className="section-title fade-up">
            مميزات <span className="title-highlight">هداية</span>
          </h2>
          <p className="section-subtitle fade-up">
            كل ما تحتاجه في تطبيق إسلامي واحد
          </p>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card fade-up">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* قسم خطوات الاستخدام (steps) */}
      <section className="steps-section">
        <div className="section-container">
          <h2 className="section-title fade-up">
            ابدأ مع <span className="title-highlight">هداية</span> في ٣ خطوات
          </h2>

          <div className="steps-container">
            {steps.map((step, index) => (
              <div key={index} className="step-card fade-up">
                <div className="step-number">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* قسم إحصائيات */}
      <section className="stats-section">
        <div className="stats-container">
          <div className="stat-item fade-up">
            <div className="stat-number">+١٠٠</div>
            <div className="stat-label">سؤال ديني</div>
          </div>
          <div className="stat-item fade-up">
            <div className="stat-number">+٥٠</div>
            <div className="stat-label">نشيد إسلامي</div>
          </div>
          <div className="stat-item fade-up">
            <div className="stat-number">+٢٠</div>
            <div className="stat-label">قارئ قرآن</div>
          </div>
          <div className="stat-item fade-up">
            <div className="stat-number">+١٠٠٠</div>
            <div className="stat-label">مستخدم سعيد</div>
          </div>
        </div>
      </section>

      {/* قسم الدعوة للتحميل */}
      <section id="about" className="cta-section">
        <div className="cta-container">
          <h2 className="fade-up">انضم إلى مجتمع هداية الآن</h2>
          <p className="fade-up">
            تطبيق إسلامي متكامل يجمع بين الأصالة والمعاصرة في بيئة آمنة ومريحة
          </p>
          <div className="cta-buttons fade-up">
            {!isAuthenticated ? (
              <button
                className="primary-btn"
                onClick={() => navigate("/signup")}
              >
                إنشاء حساب مجاني
              </button>
            ) : (
              <button
                className="primary-btn"
                onClick={() => navigate("/profile")}
              >
                اذهب إلى ملفي الشخصي
              </button>
            )}

            {/* أزرار المتاجر في قسم CTA */}
            <div className="store-badges">
              <a href="#" className="store-button google-play">
                <span className="store-icon"></span>
                <span className="store-text">
                  <span className="store-small">GET IT ON</span>
                  <span className="store-big">Google Play</span>
                </span>
              </a>
              <a href="#" className="store-button app-store">
                <span className="store-icon"></span>
                <span className="store-text">
                  <span className="store-small">Download on the</span>
                  <span className="store-big">App Store</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* التذييل */}
      <footer id="contact" className="landing-footer">
        <div className="footer-container">
          <div className="footer-info">
            <div className="footer-logo">
              <span className="logo-icon">✨</span>
              <span className="logo-text">هداية</span>
            </div>
            <p>مجتمع إسلامي آمن يجمعنا على الخير</p>
            <div className="social-links">
              <a href="#" className="social-link">
                📘
              </a>
              <a href="#" className="social-link">
                🐦
              </a>
              <a href="#" className="social-link">
                📷
              </a>
              <a href="#" className="social-link">
                🎵
              </a>
            </div>
          </div>
          <div className="footer-links">
            <div className="links-column">
              <h4>التطبيق</h4>
              <a href="#features">المميزات</a>
              <a href="#about">عن التطبيق</a>
              <a href="#">التحديثات</a>
            </div>
            <div className="links-column">
              <h4>الدعم</h4>
              <a href="#contact">تواصل معنا</a>
              <a href="#">الأسئلة الشائعة</a>
              <a href="#">سياسة الخصوصية</a>
            </div>
            <div className="links-column">
              <h4>المجتمع</h4>
              <a href="#">المسابقات</a>
              <a href="#">لوحة المتصدرين</a>
              <a href="#">الإنجازات</a>
            </div>
          </div>
        </div>
        <div className="copyright">
          <p>© ٢٠٢٦ هداية - جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  );
}
