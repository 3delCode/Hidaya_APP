// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Swal from "sweetalert2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import api from "../services/api"; // ✅ استيراد api مباشرة
import UsersTable from "../components/admin/UsersTable";
import PostsManager from "../components/admin/PostsManager";
import ReportsManager from "../components/admin/ReportsManager";
import NotificationsManager from "../components/admin/NotificationsManager";
import AdminStats from "../components/admin/AdminStats";
import "./AdminDashboard.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [reports, setReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState({
    stats: true,
    users: true,
    posts: true,
    reports: true,
    notifications: true,
  });
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState("week");

  // التحقق من صلاحية الأدمن
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "admin") {
      Swal.fire({
        icon: "error",
        title: "❌ غير مصرح",
        text: "لا تملك صلاحيات الدخول إلى لوحة التحكم",
        confirmButtonColor: "#d4af37",
        timer: 2000,
      }).then(() => {
        navigate("/app");
      });
      return;
    }

    loadAllData();
  }, [user, navigate]);

  // تحميل جميع البيانات
  const loadAllData = async () => {
    setLoading({
      stats: true,
      users: true,
      posts: true,
      reports: true,
      notifications: true,
    });
    setError(null);

    try {
      // الإحصائيات
      try {
        console.log("📊 [Admin] جلب الإحصائيات...");
        const statsData = await api.getStats(); // ✅ استخدام api مباشرة
        setStats(statsData);
      } catch (err) {
        console.error("❌ [Admin] خطأ في الإحصائيات:", err.message);
        setStats({
          totalUsers: 0,
          activeUsers: 0,
          totalPosts: 0,
          totalComments: 0,
          reportedPosts: 0,
          dailyActiveUsers: 0,
          weeklyLabels: [
            "السبت",
            "الأحد",
            "الإثنين",
            "الثلاثاء",
            "الأربعاء",
            "الخميس",
            "الجمعة",
          ],
          weeklyData: [0, 0, 0, 0, 0, 0, 0],
          monthlyLabels: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو"],
          monthlyData: [0, 0, 0, 0, 0, 0],
        });
      } finally {
        setLoading((prev) => ({ ...prev, stats: false }));
      }

      // المستخدمين
      try {
        console.log("👥 [Admin] جلب المستخدمين...");
        const usersData = await api.getUsers(); // ✅ استخدام api مباشرة
        setUsers(usersData.users || []);
      } catch (err) {
        console.error("❌ [Admin] خطأ في المستخدمين:", err.message);
        setUsers([]);
      } finally {
        setLoading((prev) => ({ ...prev, users: false }));
      }

      // المنشورات
      try {
        console.log("📝 [Admin] جلب المنشورات...");
        const postsData = await api.getPosts(); // ✅ استخدام api مباشرة
        setPosts(postsData.posts || []);
      } catch (err) {
        console.error("❌ [Admin] خطأ في المنشورات:", err.message);
        setPosts([]);
      } finally {
        setLoading((prev) => ({ ...prev, posts: false }));
      }

      // البلاغات
      try {
        console.log("⚠️ [Admin] جلب البلاغات...");
        // لو مش موجودة، استخدم مصفوفة فاضية
        setReports([]);
      } catch (err) {
        console.error("❌ [Admin] خطأ في البلاغات:", err.message);
        setReports([]);
      } finally {
        setLoading((prev) => ({ ...prev, reports: false }));
      }

      // الإشعارات
      try {
        console.log("🔔 [Admin] جلب الإشعارات...");
        setNotifications([]);
      } catch (err) {
        console.error("❌ [Admin] خطأ في الإشعارات:", err.message);
        setNotifications([]);
      } finally {
        setLoading((prev) => ({ ...prev, notifications: false }));
      }
    } catch (error) {
      console.error("❌ [Admin] خطأ عام:", error.message);
      setError("حدث خطأ في تحميل البيانات");
    }
  };
  // بيانات الرسوم البيانية
  const getChartData = () => {
    if (!stats) return null;

    return {
      dailyActivity: {
        labels: stats.weeklyLabels || [
          "السبت",
          "الأحد",
          "الإثنين",
          "الثلاثاء",
          "الأربعاء",
          "الخميس",
          "الجمعة",
        ],
        datasets: [
          {
            label: "المستخدمين النشطين",
            data: stats.weeklyData || [0, 0, 0, 0, 0, 0, 0],
            borderColor: "#d4af37",
            backgroundColor: "rgba(212, 175, 55, 0.1)",
            tension: 0.4,
            fill: true,
          },
        ],
      },
      monthlyPosts: {
        labels: stats.monthlyLabels || [
          "يناير",
          "فبراير",
          "مارس",
          "أبريل",
          "مايو",
          "يونيو",
        ],
        datasets: [
          {
            label: "المنشورات",
            data: stats.monthlyData || [0, 0, 0, 0, 0, 0],
            backgroundColor: "#d4af37",
            borderRadius: 8,
          },
        ],
      },
      contentDistribution: {
        labels: ["ديني", "اجتماعي", "ثقافي", "تعليمي", "ترفيهي"],
        datasets: [
          {
            data: [300, 150, 200, 180, 90],
            backgroundColor: [
              "#d4af37",
              "#0b3b2c",
              "#1a5e48",
              "#b8860b",
              "#2c3e50",
            ],
          },
        ],
      },
    };
  };

  const chartData = getChartData();

  // إحصائيات سريعة
  const quickStats = [
    {
      label: "المستخدمين الجدد اليوم",
      value: stats?.newUsersToday || 0,
      icon: "🆕",
      color: "#4CAF50",
    },
    {
      label: "نسبة النمو",
      value: `${stats?.growthRate || 0}%`,
      icon: "📈",
      color: "#2196F3",
    },
    {
      label: "المستخدمين النشطين",
      value: stats?.dailyActiveUsers || 0,
      icon: "📊",
      color: "#FF9800",
    },
    {
      label: "إجمالي الإعجابات",
      value: stats?.totalLikes || 0,
      icon: "❤️",
      color: "#f44336",
    },
  ];

  if (error) {
    return (
      <div className="error-container">
        <div className="error-icon">❌</div>
        <h2>حدث خطأ</h2>
        <p>{error}</p>
        <button className="retry-btn" onClick={loadAllData}>
          إعادة المحاولة
        </button>
        <button className="back-btn" onClick={() => navigate("/app")}>
          العودة للصفحة الرئيسية
        </button>
      </div>
    );
  }

  if (loading.stats && loading.users && loading.posts) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <h2>جاري تحميل لوحة التحكم...</h2>
        <p>يتم تحميل جميع البيانات والإحصائيات</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <div className="header-title">
          <h1>📊 لوحة التحكم الإدارية</h1>
          <p className="welcome-text">
            مرحباً، {user?.name} |{" "}
            {new Date().toLocaleDateString("ar-EG", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="header-actions">
          <select
            className="date-range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="day">اليوم</option>
            <option value="week">آخر أسبوع</option>
            <option value="month">آخر شهر</option>
            <option value="year">آخر سنة</option>
          </select>
          <button
            className="refresh-btn"
            onClick={loadAllData}
            disabled={Object.values(loading).some((v) => v)}
          >
            {Object.values(loading).some((v) => v)
              ? "جاري التحديث..."
              : "🔄 تحديث"}
          </button>
          <button className="back-btn" onClick={() => navigate("/app")}>
            🔙 رجوع
          </button>
        </div>
      </div>

      <div className="quick-stats">
        {quickStats.map((stat, index) => (
          <div key={index} className="quick-stat-card">
            <div
              className="quick-stat-icon"
              style={{ backgroundColor: stat.color + "20", color: stat.color }}
            >
              {stat.icon}
            </div>
            <div className="quick-stat-info">
              <p className="quick-stat-label">{stat.label}</p>
              <p className="quick-stat-value">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-btn ${activeTab === "stats" ? "active" : ""}`}
          onClick={() => setActiveTab("stats")}
        >
          <span className="tab-icon">📈</span>
          <span className="tab-label">الإحصائيات</span>
          {loading.stats && <span className="tab-loading"></span>}
        </button>
        <button
          className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          <span className="tab-icon">👥</span>
          <span className="tab-label">المستخدمين</span>
          <span className="tab-badge">{users.length}</span>
          {loading.users && <span className="tab-loading"></span>}
        </button>
        <button
          className={`tab-btn ${activeTab === "posts" ? "active" : ""}`}
          onClick={() => setActiveTab("posts")}
        >
          <span className="tab-icon">📝</span>
          <span className="tab-label">المنشورات</span>
          <span className="tab-badge">{posts.length}</span>
          {loading.posts && <span className="tab-loading"></span>}
        </button>
        <button
          className={`tab-btn ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          <span className="tab-icon">⚠️</span>
          <span className="tab-label">البلاغات</span>
          <span className="tab-badge">{reports.length}</span>
          {loading.reports && <span className="tab-loading"></span>}
        </button>
        <button
          className={`tab-btn ${activeTab === "notifications" ? "active" : ""}`}
          onClick={() => setActiveTab("notifications")}
        >
          <span className="tab-icon">🔔</span>
          <span className="tab-label">الإشعارات</span>
          <span className="tab-badge">{notifications.length}</span>
          {loading.notifications && <span className="tab-loading"></span>}
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "stats" && (
          <div className="stats-tab">
            <AdminStats stats={stats} loading={loading.stats} />

            {chartData && (
              <div className="charts-grid">
                <div className="chart-card">
                  <div className="chart-header">
                    <h3>📊 نشاط المستخدمين اليومي</h3>
                  </div>
                  <div className="chart-container">
                    <Line
                      data={chartData.dailyActivity}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                      }}
                    />
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <h3>📊 المنشورات الشهرية</h3>
                  </div>
                  <div className="chart-container">
                    <Bar
                      data={chartData.monthlyPosts}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                      }}
                    />
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-header">
                    <h3>📊 توزيع المحتوى</h3>
                  </div>
                  <div className="chart-container pie-chart">
                    <Doughnut
                      data={chartData.contentDistribution}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { position: "bottom" } },
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "users" && (
          <UsersTable
            users={users}
            loading={loading.users}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === "posts" && (
          <PostsManager
            posts={posts}
            loading={loading.posts}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === "reports" && (
          <ReportsManager
            reports={reports}
            loading={loading.reports}
            onRefresh={loadAllData}
          />
        )}

        {activeTab === "notifications" && (
          <NotificationsManager
            notifications={notifications}
            loading={loading.notifications}
            onRefresh={loadAllData}
          />
        )}
      </div>
    </div>
  );
}
