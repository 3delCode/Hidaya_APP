// src/pages/Profile.jsx
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import api from "../services/api";
import Swal from "sweetalert2";
import PostCard from "../components/posts/PostCard";
import EditProfileModal from "./EditProfileModal";
import StoriesBar from "./StoriesBar"; // ✅ شريط القصص
import "./Profile.css";

export default function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: authUser, updateUserPhoto, updateUserBanner, logout, updateUser } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);

  const isProfilePage = location.pathname === "/profile";

  // تحديث البيانات من AuthContext
  useEffect(() => {
    if (authUser) {
      console.log("✅ [Profile] تم تحميل الملف الشخصي:", authUser.name);
      setUser(authUser);
      setLoading(false);
      setImageError(false);
      setBannerError(false);
    } else {
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          setUser(parsedUser);
          console.log("✅ [Profile] تم تحميل المستخدم من localStorage");
        } catch (error) {
          console.error("❌ [Profile] خطأ في قراءة localStorage:", error.message);
        }
      }
      setLoading(false);
    }
  }, [authUser, refreshKey]);

  // جلب منشورات المستخدم
  useEffect(() => {
    const loadUserPosts = async () => {
      if (!user?.id) return;

      try {
        setPostsLoading(true);
        console.log(`📥 [Profile] جلب منشورات المستخدم: ${user.id}`);

        const response = await api.getUserPosts(user.id);

        if (response && response.success && response.posts) {
          setPosts(response.posts);
          console.log(`✅ [Profile] تم جلب ${response.posts.length} منشور`);
        } else {
          setPosts([]);
        }
      } catch (error) {
        console.error("❌ [Profile] خطأ في جلب المنشورات:", error.message);
        setPosts([]);
      } finally {
        setPostsLoading(false);
      }
    };

    loadUserPosts();
  }, [user?.id, refreshKey]);

  // تحديث البيانات عند العودة للصفحة
  useEffect(() => {
    if (user?.id && isProfilePage) {
      console.log("📢 [Profile] تم العودة للصفحة - تحديث البيانات...");
      
      fetchUserProfile();
      
      api.getUserPosts(user.id)
        .then((response) => {
          if (response && response.success && response.posts) {
            setPosts(response.posts);
          }
        })
        .catch((error) => {
          console.error("❌ [Profile] خطأ في تحديث المنشورات:", error.message);
        });
    }
  }, [location.key]);

  // استماع للمنشورات الجديدة
  useEffect(() => {
    const handleNewPost = (event) => {
      if (event.key === "postAdded" && user?.id) {
        console.log("📢 [Profile] تم اكتشاف منشور جديد من localStorage");
        api.getUserPosts(user.id)
          .then((response) => {
            if (response && response.success && response.posts) {
              setPosts(response.posts);
            }
          })
          .catch((error) => {
            console.error("❌ [Profile] خطأ في تحديث المنشورات:", error.message);
          });
      }
    };

    window.addEventListener("storage", handleNewPost);
    return () => window.removeEventListener("storage", handleNewPost);
  }, [user?.id]);

  // تحديث الملف الشخصي من السيرفر
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      console.log("🔄 [Profile] تحديث الملف الشخصي...");

      const response = await api.getProfile();

      if (response.success && response.user) {
        setUser(response.user);
        localStorage.setItem("user", JSON.stringify(response.user));
        setImageError(false);
        setBannerError(false);
        setError(null);
        console.log("✅ [Profile] تم تحديث الملف الشخصي");
        return true;
      } else {
        setError("فشل في تحميل البيانات");
        return false;
      }
    } catch (error) {
      console.error("❌ [Profile] خطأ في تحديث البيانات:", error.message);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      } else {
        setError(error.message || "حدث خطأ في الاتصال بالسيرفر");
      }
      return false;
    } finally {
      setLoading(false);
    }
  };

  // دوال رفع الصور
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: "الرجاء اختيار صورة فقط",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "❌ حجم كبير",
        text: "الحد الأقصى 5 ميجابايت",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    try {
      setUploadingPhoto(true);

      Swal.fire({
        title: "جاري رفع الصورة...",
        html: "قد يستغرق هذا 30 ثانية",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const formData = new FormData();
      formData.append("photo", file);

      const response = await api.updatePhoto(formData);
      Swal.close();

      if (response?.success) {
        updateUserPhoto(response.photo);
        setUser((prev) => ({ ...prev, photo: response.photo }));
        setImageError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم التحديث",
          text: "تم تحديث الصورة بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });

        console.log("✅ [Profile] تم تحديث الصورة:", response.photo);
      } else {
        throw new Error(response?.message || "فشل تحديث الصورة");
      }
    } catch (error) {
      Swal.close();
      console.error("❌ [Profile] خطأ في رفع الصورة:", error.message);

      Swal.fire({
        icon: "error",
        title: "❌ فشل",
        text: error.message || "حدث خطأ في رفع الصورة",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleImageDelete = async () => {
    const result = await Swal.fire({
      title: "تأكيد الحذف",
      text: "هل أنت متأكد من حذف الصورة؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      background: isDarkMode ? "#2c3e50" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.deletePhoto();

      if (response.success) {
        updateUserPhoto(null);
        setUser((prev) => ({ ...prev, photo: null }));
        setImageError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم الحذف",
          text: "تم حذف الصورة بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });

        console.log("✅ [Profile] تم حذف الصورة");
      }
    } catch (error) {
      console.error("❌ [Profile] خطأ في حذف الصورة:", error.message);

      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "حدث خطأ في حذف الصورة",
        confirmButtonColor: "#d4af37",
      });
    }
  };

  const handleBannerUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: "الرجاء اختيار صورة فقط",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "❌ حجم كبير",
        text: "الحد الأقصى 5 ميجابايت",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    try {
      setUploadingBanner(true);

      Swal.fire({
        title: "جاري رفع البانر...",
        html: "قد يستغرق هذا 30 ثانية",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const formData = new FormData();
      formData.append("banner", file);

      const response = await api.updateBanner(formData);
      Swal.close();

      if (response?.success) {
        updateUserBanner(response.banner);
        setUser((prev) => ({ ...prev, banner: response.banner }));
        setBannerError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم التحديث",
          text: "تم تحديث البانر بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });

        console.log("✅ [Profile] تم تحديث البانر:", response.banner);
      } else {
        throw new Error(response?.message || "فشل تحديث البانر");
      }
    } catch (error) {
      Swal.close();
      console.error("❌ [Profile] خطأ في رفع البانر:", error.message);

      Swal.fire({
        icon: "error",
        title: "❌ فشل",
        text: error.message || "حدث خطأ في رفع البانر",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleBannerDelete = async () => {
    const result = await Swal.fire({
      title: "تأكيد الحذف",
      text: "هل أنت متأكد من حذف البانر؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
      background: isDarkMode ? "#2c3e50" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
    });

    if (!result.isConfirmed) return;

    try {
      const response = await api.deleteBanner();

      if (response.success) {
        updateUserBanner(null);
        setUser((prev) => ({ ...prev, banner: null }));
        setBannerError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم الحذف",
          text: "تم حذف البانر بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });

        console.log("✅ [Profile] تم حذف البانر");
      }
    } catch (error) {
      console.error("❌ [Profile] خطأ في حذف البانر:", error.message);

      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "حدث خطأ في حذف البانر",
        confirmButtonColor: "#d4af37",
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const handleEditSuccess = (updatedUserData) => {
    updateUser(updatedUserData);
    setUser(prev => ({ ...prev, ...updatedUserData }));
    setRefreshKey(prev => prev + 1);
    
    Swal.fire({
      icon: "success",
      title: "✅ تم التحديث",
      text: "تم تحديث الملف الشخصي بنجاح",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  // دوال عرض الصور
  const renderProfilePhoto = () => {
    if (!user?.photo || imageError) {
      return (
        <div className="profile-avatar-placeholder">
          <span className="profile-emoji">{user?.name?.charAt(0) || "👤"}</span>
        </div>
      );
    }

    return (
      <img
        src={user.photo}
        alt={user.name}
        className="profile-avatar-img"
        onError={() => {
          console.log("❌ [Profile] فشل تحميل الصورة:", user.photo);
          setImageError(true);
        }}
        onLoad={() => console.log("✅ [Profile] تم تحميل الصورة")}
      />
    );
  };

  const renderBanner = () => {
    if (!user?.banner || bannerError) {
      return (
        <div className="banner-placeholder">
          <span>📷 أضف غلاف</span>
        </div>
      );
    }

    return (
      <img
        src={user.banner}
        alt="banner"
        className="banner-img"
        onError={() => {
          console.log("❌ [Profile] فشل تحميل البانر:", user.banner);
          setBannerError(true);
        }}
        onLoad={() => console.log("✅ [Profile] تم تحميل البانر")}
      />
    );
  };

  const getJoinedDate = () => {
    if (user?.created_at) {
      try {
        const date = new Date(user.created_at);
        if (isNaN(date.getTime())) return "غير معروف";

        const options = { year: "numeric", month: "long", day: "numeric" };
        return date.toLocaleDateString("ar-EG", options);
      } catch (error) {
        console.error("❌ [Profile] خطأ في تنسيق التاريخ:", error.message);
        return "غير معروف";
      }
    }
    return "غير معروف";
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
        <p>جاري تحميل الملف الشخصي...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-error">
        <p>❌ {error}</p>
        <button onClick={fetchUserProfile}>إعادة المحاولة</button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-error">
        <p>لا توجد بيانات</p>
        <button onClick={() => navigate("/login")}>تسجيل الدخول</button>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="islamic-pattern-profile"></div>

      <div className="profile-container">
        <div className="profile-header">
          <button className="btn-back" onClick={() => navigate("/app")}>
            ← العودة
          </button>
          <h1>الملف الشخصي</h1>
          <button className="btn-refresh" onClick={() => setRefreshKey(prev => prev + 1)}>
            ↻ تحديث
          </button>
        </div>

        {/* =====================================
            📱 شريط القصص - جديد
            ===================================== */}
        <StoriesBar />

        <div className="profile-main-card">
          <div className="profile-cover" style={{ position: "relative" }}>
            {renderBanner()}

            <div className="banner-actions">
              <label
                className={`btn-upload-banner ${uploadingBanner ? "disabled" : ""}`}
              >
                {uploadingBanner ? "جاري الرفع..." : "تغيير الغلاف"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  disabled={uploadingBanner}
                  style={{ display: "none" }}
                />
              </label>
              {user?.banner && (
                <button
                  className="btn-delete-banner"
                  onClick={handleBannerDelete}
                  disabled={uploadingBanner}
                >
                  حذف
                </button>
              )}
            </div>
          </div>

          <div className="profile-body">
            <div className="profile-photo-main">
              {renderProfilePhoto()}

              <div className="profile-photo-actions">
                <label
                  className={`btn-upload ${uploadingPhoto ? "disabled" : ""}`}
                >
                  {uploadingPhoto ? "جاري الرفع..." : "تغيير الصورة"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingPhoto}
                    style={{ display: "none" }}
                  />
                </label>
                {user.photo && (
                  <button
                    className="btn-delete"
                    onClick={handleImageDelete}
                    disabled={uploadingPhoto}
                  >
                    حذف
                  </button>
                )}
              </div>
            </div>

            <h2 className="profile-name">{user.name}</h2>
            <p className="profile-bio">{user.bio || "لا يوجد وصف"}</p>

            <div className="profile-info-grid">
              <div className="info-item">
                <span className="info-label">البريد الإلكتروني</span>
                <span className="info-value">{user.email || "غير محدد"}</span>
              </div>
              <div className="info-item">
                <span className="info-label">الهاتف</span>
                <span className="info-value">{user.phone || "غير محدد"}</span>
              </div>
              <div className="info-item">
                <span className="info-label">الدور</span>
                <span className="info-value">
                  {user.role === "admin" ? "مدير" : "مستخدم"}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">الحالة</span>
                <span
                  className="info-value"
                  style={{
                    color: user.status === "active" ? "#4CAF50" : "#f44336",
                    fontWeight: "bold",
                  }}
                >
                  {user.status === "active" ? "🟢 نشط" : "🔴 غير نشط"}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">تاريخ الانضمام</span>
                <span className="info-value">{getJoinedDate()}</span>
              </div>
            </div>

            <div className="profile-stats">
              <div className="stat">
                <p className="stat-number">{user.followers || 0}</p>
                <p className="stat-label">المتابعون</p>
              </div>
              <div className="stat">
                <p className="stat-number">{user.following || 0}</p>
                <p className="stat-label">يتابع</p>
              </div>
              <div className="stat">
                <p className="stat-number">{posts.length || 0}</p>
                <p className="stat-label">المنشورات</p>
              </div>
            </div>

            {/* أزرار الإجراءات - مع زر المنشورات المحفوظة */}
            <div className="profile-actions">
              <button 
                className="btn-saved-posts" 
                onClick={() => navigate('/saved')}
                title="عرض المنشورات التي حفظتها"
              >
                <span className="btn-icon">⭐</span>
                المنشورات المحفوظة
              </button>
              <button 
                className="btn-edit-profile" 
                onClick={() => setShowEditModal(true)}
              >
                <span className="btn-icon">✎</span>
                تعديل الملف الشخصي
              </button>
              <button className="btn-logout" onClick={handleLogout}>
                <span className="btn-icon">🚪</span>
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>

        <div className="profile-posts-section">
          <h3>منشوراتك</h3>

          {postsLoading ? (
            <div className="posts-loading">
              <div className="spinner-small"></div>
              <p>جاري تحميل المنشورات...</p>
            </div>
          ) : posts.length > 0 ? (
            <div className="profile-posts-list">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onPostUpdated={(updatedPost) => {
                    setPosts((prevPosts) =>
                      prevPosts.map((p) =>
                        p.id === updatedPost.id ? updatedPost : p,
                      ),
                    );
                  }}
                  onPostDeleted={(postId) => {
                    setPosts((prevPosts) =>
                      prevPosts.filter((p) => p.id !== postId),
                    );
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="empty-posts">
              <p>لا توجد منشورات بعد</p>
              <button
                className="create-post-btn"
                onClick={() => navigate("/app", { state: { openPostForm: true } })}
              >
                + أنشئ منشورك الأول
              </button>
            </div>
          )}
        </div>
      </div>

      {/* مودال تعديل الملف الشخصي */}
      <EditProfileModal 
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
}