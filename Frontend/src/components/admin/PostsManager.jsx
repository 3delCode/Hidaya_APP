// src/components/admin/PostsManager.jsx
import React, { useState, useEffect } from "react";
import { useDarkMode } from "../../context/DarkModeContext";
import { AdminAPI } from "../../services/api"; // ✅ استيراد AdminAPI مباشرة
import Swal from "sweetalert2";
import "./PostsManager.css";

export default function PostsManager() {
  const { isDarkMode } = useDarkMode();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const POSTS_PER_PAGE = 20;

  useEffect(() => {
    fetchPosts();
  }, [currentPage]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      // ✅ استخدام AdminAPI مباشرة
      const response = await AdminAPI.getPosts(currentPage, POSTS_PER_PAGE);

      if (response?.success) {
        setPosts(response.posts || []);
        setTotalPages(response.totalPages || 1);
      } else {
        setPosts([]);
      }
    } catch (error) {
      console.error("❌ [PostsManager] خطأ في جلب المنشورات:", error.message);
      setPosts([]);

      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "فشل تحميل المنشورات",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId, authorName) => {
    const result = await Swal.fire({
      title: "⚠️ تأكيد الحذف",
      html: `هل أنت متأكد من حذف منشور <strong>${authorName}</strong>؟`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    });

    if (result.isConfirmed) {
      try {
        const response = await AdminAPI.deletePost(postId); // ✅ استخدام AdminAPI

        if (response?.success) {
          setPosts((prev) => prev.filter((p) => p.id !== postId));

          Swal.fire({
            icon: "success",
            title: "✅ تم الحذف",
            text: "تم حذف المنشور بنجاح",
            timer: 1500,
            showConfirmButton: false,
          });
        }
      } catch (error) {
        console.error("❌ [PostsManager] خطأ في حذف المنشور:", error.message);

        Swal.fire({
          icon: "error",
          title: "خطأ",
          text: "فشل حذف المنشور",
          confirmButtonColor: "#d4af37",
        });
      }
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const filteredPosts = posts.filter((post) => {
    if (filter !== "all" && post.status !== filter) return false;
    if (searchTerm) {
      return (
        post.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.user_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return true;
  });

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "—";
    }
  };

  if (loading) {
    return (
      <div className={`posts-loading ${isDarkMode ? "dark" : ""}`}>
        <div className="spinner"></div>
        <p>جاري تحميل المنشورات...</p>
      </div>
    );
  }

  return (
    <div className={`posts-manager ${isDarkMode ? "dark" : ""}`}>
      <div className="posts-header">
        <h2>📝 إدارة المنشورات</h2>
        <button className="refresh-btn" onClick={fetchPosts}>
          🔄 تحديث
        </button>
      </div>

      <div className="posts-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 بحث في المنشورات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-buttons">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            الكل
          </button>
          <button
            className={filter === "active" ? "active" : ""}
            onClick={() => setFilter("active")}
          >
            نشط
          </button>
          <button
            className={filter === "reported" ? "active" : ""}
            onClick={() => setFilter("reported")}
          >
            مبلغ عنه
          </button>
          <button
            className={filter === "hidden" ? "active" : ""}
            onClick={() => setFilter("hidden")}
          >
            مخفي
          </button>
        </div>
      </div>

      <div className="posts-table-container">
        <table className="posts-table">
          <thead>
            <tr>
              <th>#</th>
              <th>المحتوى</th>
              <th>الكاتب</th>
              <th>الوسائط</th>
              <th>الإعجابات</th>
              <th>التعليقات</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredPosts.length === 0 ? (
              <tr>
                <td colSpan="8" className="no-data">
                  لا توجد منشورات
                </td>
              </tr>
            ) : (
              filteredPosts.map((post, index) => (
                <tr key={post.id}>
                  <td>{index + 1}</td>
                  <td className="post-content-cell">
                    {post.content?.substring(0, 50)}...
                  </td>
                  <td>
                    {post.media ? (
                      <div
                        className={`post-media-preview ${post.type === "video" ? "video" : ""}`}
                      >
                        {post.type === "image" ? (
                          <img
                            src={post.image || post.media}
                            alt="media"
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "/default-image.png";
                            }}
                          />
                        ) : post.type === "video" ? (
                          <>
                            <video
                              src={post.video || post.media}
                              muted
                              loop
                              onMouseEnter={(e) => e.target.play()}
                              onMouseLeave={(e) => {
                                e.target.pause();
                                e.target.currentTime = 0;
                              }}
                            />
                            <span className="video-icon">▶️</span>
                          </>
                        ) : (
                          <span>📄</span>
                        )}
                      </div>
                    ) : (
                      <span className="light-text">—</span>
                    )}
                  </td>
                  <td>{post.user_name || "—"}</td>
                  <td>{post.likes_count || 0}</td>
                  <td>{post.comments_count || 0}</td>
                  <td>{formatDate(post.created_at)}</td>
                  <td>
                    <span className={`post-status ${post.status || "active"}`}>
                      {post.status === "active"
                        ? "نشط"
                        : post.status === "reported"
                          ? "مبلغ عنه"
                          : post.status === "hidden"
                            ? "مخفي"
                            : "نشط"}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button
                      className="view-btn"
                      onClick={() => window.open(`/posts/${post.id}`, "_blank")}
                      title="عرض المنشور"
                    >
                      👁️
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeletePost(post.id, post.user_name)}
                      title="حذف المنشور"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            ← السابق
          </button>
          <span className="page-info">
            الصفحة {currentPage} من {totalPages}
          </span>
          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            التالي →
          </button>
        </div>
      )}
    </div>
  );
}
