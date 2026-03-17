// src/components/admin/AdminStats.jsx
import React, { useState, useEffect } from "react";
import { useDarkMode } from "../../context/DarkModeContext";
import { AdminAPI } from "../../services/api"; // ✅ استيراد AdminAPI مباشرة
import Swal from "sweetalert2";
import "./AdminStats.css";

export default function AdminStats() {
  const { isDarkMode } = useDarkMode();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalPosts: 0,
    totalComments: 0,
    reportedPosts: 0,
    dailyActiveUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("📊 [AdminStats] جلب الإحصائيات...");

      // ✅ استخدام AdminAPI مباشرة
      const response = await AdminAPI.getStats();
      console.log("📦 [AdminStats] الاستجابة:", response);

      if (response) {
        setStats({
          totalUsers: response.totalUsers || 0,
          activeUsers: response.activeUsers || 0,
          totalPosts: response.totalPosts || 0,
          totalComments: response.totalComments || 0,
          reportedPosts: response.reportedPosts || 0,
          dailyActiveUsers: response.dailyActiveUsers || 0,
        });
        console.log("✅ [AdminStats] تم جلب الإحصائيات بنجاح");
      } else {
        console.log("⚠️ [AdminStats] الاستجابة فارغة");
      }
    } catch (error) {
      console.error("❌ [AdminStats] خطأ في جلب الإحصائيات:", error.message);
      setError(error.message);

      // عرض رسالة خطأ للمستخدم
      Swal.fire({
        icon: "error",
        title: "خطأ في تحميل الإحصائيات",
        text: error.message || "فشل الاتصال بالسيرفر",
        confirmButtonColor: "#d4af37",
        confirmButtonText: "حسناً",
      });
    } finally {
      setLoading(false);
    }
  };

  // دالة آمنة لتنسيق الأرقام
  const formatNumber = (num) => {
    if (num === undefined || num === null) return "0";
    try {
      return num.toLocaleString("ar-EG");
    } catch {
      return num.toString();
    }
  };

  // بطاقات الإحصائيات
  const statCards = [
    {
      title: "إجمالي المستخدمين",
      value: stats.totalUsers,
      icon: "👥",
      color: "#4CAF50",
      bgColor: "rgba(76, 175, 80, 0.1)",
    },
    {
      title: "المستخدمين النشطين",
      value: stats.activeUsers,
      icon: "✅",
      color: "#2196F3",
      bgColor: "rgba(33, 150, 243, 0.1)",
    },
    {
      title: "إجمالي المنشورات",
      value: stats.totalPosts,
      icon: "📝",
      color: "#FF9800",
      bgColor: "rgba(255, 152, 0, 0.1)",
    },
    {
      title: "إجمالي التعليقات",
      value: stats.totalComments,
      icon: "💬",
      color: "#9C27B0",
      bgColor: "rgba(156, 39, 176, 0.1)",
    },
    {
      title: "البلاغات",
      value: stats.reportedPosts,
      icon: "⚠️",
      color: "#f44336",
      bgColor: "rgba(244, 67, 54, 0.1)",
    },
    {
      title: "نشاط اليوم",
      value: stats.dailyActiveUsers,
      icon: "📊",
      color: "#607D8B",
      bgColor: "rgba(96, 125, 139, 0.1)",
    },
  ];

  // حالة التحميل
  if (loading) {
    return (
      <div className={`admin-stats-loading ${isDarkMode ? "dark" : ""}`}>
        <div className="spinner"></div>
        <p>جاري تحميل الإحصائيات...</p>
      </div>
    );
  }

  // حالة الخطأ
  if (error) {
    return (
      <div className={`admin-stats-error ${isDarkMode ? "dark" : ""}`}>
        <div className="error-icon">❌</div>
        <h3>حدث خطأ في تحميل الإحصائيات</h3>
        <p>{error}</p>
        <button className="retry-btn" onClick={fetchStats}>
          إعادة المحاولة
        </button>
      </div>
    );
  }

  // العرض الرئيسي
  return (
    <div className={`admin-stats ${isDarkMode ? "dark" : ""}`}>
      <div className="stats-header">
        <h2>📊 نظرة عامة</h2>
        <button
          className="refresh-btn"
          onClick={fetchStats}
          title="تحديث الإحصائيات"
          disabled={loading}
        >
          {loading ? "جاري التحديث..." : "🔄 تحديث"}
        </button>
      </div>

      <div className="stats-grid">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="stat-card"
            style={{ borderColor: card.color }}
          >
            <div
              className="stat-icon"
              style={{
                backgroundColor: card.bgColor,
                color: card.color,
              }}
            >
              {card.icon}
            </div>
            <div className="stat-info">
              <h3>{card.title}</h3>
              <p className="stat-number">{formatNumber(card.value)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* إحصائيات إضافية صغيرة */}
      <div className="stats-footer">
        <p className="last-update">
          آخر تحديث: {new Date().toLocaleString("ar-EG")}
        </p>
      </div>
    </div>
  );
}