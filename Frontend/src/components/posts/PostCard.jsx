// src/components/posts/PostCard.jsx
import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useDarkMode } from "../../context/DarkModeContext";
import { usePosts } from "../../context/PostContext";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { PostsAPI } from "../../services/api";
import CommentsModal from "./CommentsModal";
import Swal from "sweetalert2";
import "./PostCard.css";

export default function PostCard({ post, onPostUpdated, onPostDeleted }) {
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const { toggleLike: toggleLikeInContext, addComment: addCommentInContext } =
    usePosts();

  // ✅ State
  const [liked, setLiked] = useState(post.liked_by_user || false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [editedContent, setEditedContent] = useState(post.content);
  const [videoDuration, setVideoDuration] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [showDivider, setShowDivider] = useState(true);
  
  // ✅ State للحفظ (جديد)
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const lastScrollY = useRef(0);

  // ✅ Refs
  const videoRef = useRef(null);

  // التحقق من صاحب المنشور
  const isOwner = user?.id === post.user_id || user?.id === post.userId;

  // تحديد نوع الوسائط
  const mediaUrl = post.video || post.image || post.media?.url;
  const mediaType = (() => {
    if (post.video || post.media?.type === "video") return "video";
    if (post.image || post.media?.type === "image") return "image";
    return null;
  })();

  // ✅ جلب حالة الحفظ عند تحميل المنشور
  useEffect(() => {
    if (user) {
      checkIfSaved();
    }
  }, [post.id, user]);

  const checkIfSaved = async () => {
    try {
      const response = await PostsAPI.checkSaved(post.id);
      if (response.success) {
        setSaved(response.saved);
      }
    } catch (error) {
      console.error("❌ خطأ في التحقق من الحفظ:", error);
    }
  };

  // ✅ حفظ/إلغاء حفظ المنشور
  const handleSave = async () => {
    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'تسجيل الدخول مطلوب',
        text: 'يجب تسجيل الدخول لحفظ المنشورات',
        confirmButtonColor: '#d4af37',
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
        position: "top-end",
        toast: true,
      });
      return;
    }

    try {
      setSaving(true);
      
      let response;
      if (saved) {
        response = await PostsAPI.unsavePost(post.id);
      } else {
        response = await PostsAPI.savePost(post.id);
      }

      if (response.success) {
        setSaved(response.saved);
        
        Swal.fire({
          icon: 'success',
          title: response.saved ? '✅ تم الحفظ' : '🗑️ تم الإزالة',
          text: response.message,
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#2c3e50" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
          position: "top-end",
          toast: true,
        });
      }
    } catch (error) {
      console.error("❌ خطأ في حفظ المنشور:", error);
      showErrorToast("فشل في حفظ المنشور");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY.current) {
        // Scrolling Down - إخفاء الخط
        setShowDivider(false);
      } else {
        // Scrolling Up - إظهار الخط
        setShowDivider(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ✅ دالة عرض رسالة نجاح (من اليمين)
  const showSuccessToast = (message) => {
    Swal.fire({
      icon: "success",
      title: "✅ تم",
      text: message,
      timer: 1500,
      showConfirmButton: false,
      background: isDarkMode ? "#2c3e50" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
      position: "top-end",
      toast: true,
    });
  };

  // ✅ دالة عرض رسالة خطأ (من اليمين)
  const showErrorToast = (message) => {
    Swal.fire({
      icon: "error",
      title: "❌ خطأ",
      text: message,
      timer: 1500,
      showConfirmButton: false,
      background: isDarkMode ? "#2c3e50" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
      position: "top-end",
      toast: true,
    });
  };

  // ✅ دالة الإعجاب
  const handleLike = async () => {
    if (likeLoading) return;

    const wasLiked = liked;
    const oldCount = likesCount;

    setLiked(!wasLiked);
    setLikesCount(!wasLiked ? oldCount + 1 : oldCount - 1);
    setLikeLoading(true);

    try {
      const response = await PostsAPI.toggleLike(post.id);

      console.log("📦 رد السيرفر:", response);

      if (response?.success) {
        setLiked(response.liked);
        setLikesCount(response.likesCount);

        // ✅ ظهور رسالة الإعجاب/الإلغاء
        showSuccessToast(response.liked ? "تم الإعجاب" : "تم إلغاء الإعجاب");

        setTimeout(() => {
          if (toggleLikeInContext) {
            toggleLikeInContext(post.id, user?.id);
          }
          if (onPostUpdated) {
            onPostUpdated({
              ...post,
              liked_by_user: response.liked,
              likes_count: response.likesCount,
            });
          }
        }, 50);
      } else {
        setLiked(wasLiked);
        setLikesCount(oldCount);
        showErrorToast(response?.message || "فشل الإعجاب");
      }
    } catch (error) {
      console.error("❌ خطأ:", error);
      setLiked(wasLiked);
      setLikesCount(oldCount);
      showErrorToast(error.message);
    } finally {
      setLikeLoading(false);
    }
  };

  // حساب مدة الفيديو
  const handleVideoLoaded = () => {
    if (videoRef.current) {
      try {
        const duration = Math.round(videoRef.current.duration);
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        setVideoDuration(`${minutes}:${seconds < 10 ? "0" : ""}${seconds}`);
      } catch (error) {
        console.error("❌ [PostCard] خطأ في حساب مدة الفيديو:", error.message);
      } finally {
        setVideoLoading(false);
      }
    }
  };

  // متابعة تقدم تحميل الفيديو
  const handleVideoProgress = () => {
    if (videoRef.current) {
      try {
        const buffered = videoRef.current.buffered;
        if (buffered.length > 0) {
          const loaded = buffered.end(buffered.length - 1);
          const duration = videoRef.current.duration;
          if (duration > 0) {
            const progress = (loaded / duration) * 100;
            setVideoProgress(Math.round(progress));
          }
        }
      } catch (error) {
        console.error("❌ [PostCard] خطأ في تقدم الفيديو:", error.message);
      }
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.addEventListener("progress", handleVideoProgress);
      video.addEventListener("loadeddata", () => setVideoLoading(false));
      video.addEventListener("waiting", () => setVideoLoading(true));
      video.addEventListener("canplay", () => setVideoLoading(false));
      video.addEventListener("error", (e) => {
        console.error("❌ [PostCard] خطأ في تشغيل الفيديو:", e);
        setVideoLoading(false);
      });
    }

    return () => {
      if (video) {
        video.removeEventListener("progress", handleVideoProgress);
        video.removeEventListener("loadeddata", () => setVideoLoading(false));
        video.removeEventListener("waiting", () => setVideoLoading(true));
        video.removeEventListener("canplay", () => setVideoLoading(false));
        video.removeEventListener("error", () => {});
      }
    };
  }, []);

  // قائمة الإجراءات (تعديل/حذف)
  const handleMenuClick = () => {
    Swal.fire({
      title: "إدارة المنشور",
      text: "ماذا تريد أن تفعل؟",
      icon: "question",
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: "📝 تعديل",
      denyButtonText: "🗑️ حذف",
      cancelButtonText: "❌ إلغاء",
      confirmButtonColor: "#d4af37",
      denyButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      background: isDarkMode ? "#2c3e50" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        handleEditClick();
      } else if (result.isDenied) {
        handleDelete();
      }
    });
  };

  // ✅ تعديل منشور
  const handleEditClick = () => {
    Swal.fire({
      title: "تعديل المنشور",
      input: "textarea",
      inputValue: editedContent,
      inputPlaceholder: "اكتب محتوى المنشور...",
      showCancelButton: true,
      confirmButtonText: "💾 حفظ",
      cancelButtonText: "❌ إلغاء",
      confirmButtonColor: "#d4af37",
      cancelButtonColor: "#6c757d",
      background: isDarkMode ? "#2c3e50" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
      inputValidator: (value) => {
        if (!value) {
          return "محتوى المنشور مطلوب!";
        }
      },
      preConfirm: async (newContent) => {
        try {
          setLoading(true);

          const response = await PostsAPI.updatePost(post.id, {
            content: newContent,
          });

          if (response.success) {
            setEditedContent(newContent);

            if (onPostUpdated) {
              onPostUpdated(response.post);
            }

            // ✅ ظهور رسالة نجاح التعديل
            showSuccessToast("تم تعديل المنشور");
            return true;
          }
        } catch (error) {
          console.error("❌ [PostCard] خطأ في التعديل:", error.message);
          showErrorToast(error.message || "فشل التعديل");
          return false;
        } finally {
          setLoading(false);
        }
      },
      allowOutsideClick: () => !loading,
    });
  };

  // ✅ حذف منشور
  const handleDelete = async () => {
    try {
      const postId = Number(post.id);
      if (isNaN(postId)) {
        throw new Error(`معرف المنشور غير صالح: ${post.id}`);
      }

      const result = await Swal.fire({
        title: "هل أنت متأكد؟",
        text: "لن تتمكن من استعادة هذا المنشور بعد الحذف!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#dc3545",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "نعم، احذف",
        cancelButtonText: "إلغاء",
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
        reverseButtons: true,
      });

      if (!result.isConfirmed) return;

      setLoading(true);

      const response = await PostsAPI.deletePost(postId);

      if (response.success) {
        if (onPostDeleted) {
          onPostDeleted(post.id);
        }
        // ✅ ظهور رسالة نجاح الحذف
        showSuccessToast("تم حذف المنشور");
      }
    } catch (error) {
      console.error("❌ [PostCard] خطأ في الحذف:", error.message);
      showErrorToast(error.message || "فشل حذف المنشور");
    } finally {
      setLoading(false);
    }
  };

  // ✅ إضافة تعليق
  const handleAddComment = (newCommentObj) => {
    console.log("✅ [PostCard] تم إضافة تعليق جديد:", newCommentObj);

    if (addCommentInContext) {
      addCommentInContext(post.id, newCommentObj);
    }

    if (onPostUpdated) {
      onPostUpdated({
        ...post,
        comments_count: (post.comments_count || 0) + 1,
      });
    }

    // ✅ ظهور رسالة نجاح التعليق
    showSuccessToast("تم إضافة التعليق");
  };

  const handleCommentChange = (e) => {
    setNewComment(e.target.value);
  };

  // ✅ إرسال تعليق
  const handleCommentSubmit = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await PostsAPI.addComment(post.id, newComment);

      if (response?.success) {
        setNewComment("");
        handleAddComment(response.comment);
      }
    } catch (error) {
      console.error("❌ [PostCard] خطأ في إضافة التعليق:", error.message);
      showErrorToast(error.message || "فشل إضافة التعليق");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleCommentSubmit();
    }
  };

  // تحكمات الفيديو
  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen().catch((error) => {
          console.error("❌ [PostCard] خطأ في ملء الشاشة:", error.message);
        });
      }
    }
  };

  // تنسيق الوقت
  const timeAgo = (() => {
    try {
      return formatDistanceToNow(new Date(post.created_at), {
        addSuffix: true,
        locale: ar,
      });
    } catch (error) {
      console.error("❌ [PostCard] خطأ في تنسيق الوقت:", error.message);
      return "منذ فترة";
    }
  })();

  return (
    <>
      <div className={`post-card ${isDarkMode ? "dark" : ""}`}>
        <div className="post-header">
          <div className="post-user">
            <div className="user-avatar">
              {post.user_photo ? (
                <img
                  src={post.user_photo}
                  alt={post.user_name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/default-avatar.png";
                  }}
                />
              ) : (
                <div className="avatar-placeholder">
                  {post.user_name?.charAt(0) || "👤"}
                </div>
              )}
            </div>
            <div className="user-info">
              <h4>{post.user_name}</h4>
              <span className="post-time">{timeAgo}</span>
            </div>
          </div>

          {isOwner && (
            <button
              className="post-menu"
              onClick={handleMenuClick}
              disabled={loading}
            >
              ⋮
            </button>
          )}
        </div>

        <div className="post-content">
          <p>{editedContent}</p>

          {/* عرض الفيديو */}
          {mediaType === "video" && mediaUrl && (
            <div
              className={`post-video-container ${post.video_orientation || ""}`}
            >
              <video
                ref={videoRef}
                src={mediaUrl}
                controls
                className="post-video"
                poster={post.video_thumbnail || post.media?.thumbnail}
                preload="metadata"
                onLoadedMetadata={handleVideoLoaded}
                onError={(e) => {
                  console.error("❌ [PostCard] خطأ في تحميل الفيديو:", e);
                }}
              >
                متصفحك لا يدعم تشغيل الفيديو
              </video>

              <button
                className={`video-mute-btn ${isMuted ? "muted" : ""}`}
                onClick={toggleMute}
              >
                {isMuted ? "🔇" : "🔊"}
              </button>

              <button
                className="video-fullscreen-btn"
                onClick={toggleFullscreen}
              >
                ⛶
              </button>

              {videoLoading && (
                <div
                  className="video-progress-bar"
                  style={{ width: `${videoProgress}%` }}
                ></div>
              )}

              {videoDuration && (
                <div className="video-duration-badge">⏱️ {videoDuration}</div>
              )}
            </div>
          )}

          {/* عرض الصورة */}
          {mediaType === "image" && mediaUrl && (
            <div className="post-image">
              <img
                src={mediaUrl}
                alt="Post content"
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/default-image.png";
                }}
              />
            </div>
          )}
        </div>

        <div className="post-stats">
          <span className="stat">
            <span className="stat-icon">❤️</span>
            <span>{likesCount}</span>
          </span>
          <span className="stat">
            <span className="stat-icon">💬</span>
            <span>{post.comments_count || 0}</span>
          </span>
          <span className="stat">
            <span className="stat-icon">🔄</span>
            <span>{post.shares_count || 0}</span>
          </span>
        </div>

        <div className="post-actions">
          <button
            className={`action-btn ${liked ? "liked" : ""}`}
            onClick={handleLike}
            disabled={likeLoading}
          >
            <span className="action-icon">❤️</span>
            <span>إعجاب {likesCount}</span>
          </button>
          
          {/* ✅ زر الحفظ (جديد) */}
          <button
            className={`action-btn ${saved ? "saved" : ""}`}
            onClick={handleSave}
            disabled={saving}
          >
            <span className="action-icon">{saved ? "⭐" : "☆"}</span>
            <span>{saved ? "محفوظ" : "حفظ"}</span>
          </button>
          
          <button className="action-btn" onClick={() => setShowComments(true)}>
            <span className="action-icon">💬</span>
            <span>
              تعليق {post.comments_count > 0 && `(${post.comments_count})`}
            </span>
          </button>
          <button className="action-btn">
            <span className="action-icon">🔄</span>
            <span>مشاركة</span>
          </button>
        </div>
        
        {/* خط التمرير الديناميكي */}
        <div
          className={`post-divider ${showDivider ? "visible" : "hidden"}`}
        ></div> 

        {/* حقل تعليق سريع */}
        <div className="quick-comment">
          <div className="quick-comment-avatar">
            {user?.photo ? (
              <img
                src={user.photo}
                alt={user.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/default-avatar.png";
                }}
              />
            ) : (
              <div className="avatar-placeholder-small">
                {user?.name?.charAt(0) || "👤"}
              </div>
            )}
          </div>
          <div className="quick-comment-input">
            <input
              type="text"
              placeholder="اكتب تعليقاً..."
              value={newComment}
              onChange={handleCommentChange}
              onKeyPress={handleKeyPress}
              disabled={loading}
            />
            {newComment.trim() && (
              <button
                className="quick-comment-submit"
                onClick={handleCommentSubmit}
                disabled={loading}
              >
                نشر
              </button>
            )}
          </div>
        </div>
      </div>

      {showComments && (
        <CommentsModal
          postId={post.id}
          onClose={() => setShowComments(false)}
          onCommentAdded={handleAddComment}
        />
      )}
    </>
  );
}