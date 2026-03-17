// src/pages/Home.jsx (أو Feed.jsx)
import React, { useState , useRef , useEffect } from "react";
import { usePosts } from "../context/PostContext";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/posts/PostCard";
import CreatePost from "../components/posts/CreatePost";
import "./Feed.css";

export default function Home() {
  const [showDivider, setShowDivider] = useState(true);
  const lastScrollY = useRef(0);
  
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

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const { 
    posts, 
    loading, 
    error, 
    fetchPosts,
    updatePost, 
    deletePost, 
    toggleLike,
    addComment
  } = usePosts();
  
  const { user } = useAuth();
  const [showCreatePost, setShowCreatePost] = useState(false);

  const handlePostUpdated = (updatedPost) => {
    updatePost(updatedPost);
  };

  const handlePostDeleted = (postId) => {
    deletePost(postId);
  };

  const handleLike = (postId) => {
    toggleLike(postId, user?.id);
  };

  // دالة للتعامل مع إضافة التعليقات
  const handleAddComment = (postId, comment) => {
    addComment(postId, comment);
  };

  // ✅ معالجة حالة التحميل
  if (loading) {
    return <div className="loading">جاري تحميل المنشورات...</div>;
  }

  // ✅ معالجة حالة الخطأ
  if (error) {
    return (
      <div className="error">
        <p>❌ {error}</p>
        <button onClick={() => fetchPosts(true)}>إعادة المحاولة</button>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* زر إنشاء منشور */}
      <button 
        className="create-post-button"
        onClick={() => setShowCreatePost(true)}
      >
        + أنشئ منشوراً جديداً
      </button>

      {/* نافذة إنشاء المنشور */}
      {showCreatePost && (
        <CreatePost onClose={() => setShowCreatePost(false)} />
      )}

      {/* قائمة المنشورات مع الخطوط الديناميكية */}
      <div className="posts-feed">
        {posts.length === 0 ? (
          <div className="no-posts">
            <p>لا توجد منشورات بعد</p>
            <button onClick={() => setShowCreatePost(true)}>
              كن أول من ينشر
            </button>
          </div>
        ) : (
          <>
            {/* خط قبل أول منشور (اختياري) */}
            <div className={`post-scroll-divider ${showDivider ? 'visible' : 'hidden'}`} />
            
            {posts.map((post, index) => (
              <React.Fragment key={post.id}>
                <PostCard
                  post={post}
                  onPostUpdated={handlePostUpdated}
                  onPostDeleted={handlePostDeleted}
                  onLike={handleLike}
                  onCommentAdded={handleAddComment}
                />
                
                {/* خط بين المنشورات (يظهر ويختفي حسب التمرير) */}
                {index < posts.length - 1 && (
                  <div className={`post-scroll-divider ${showDivider ? 'visible' : 'hidden'}`} />
                )}
              </React.Fragment>
            ))}
            
            {/* خط بعد آخر منشور (اختياري) - أضفه لو عايز */}
            {/* <div className={`post-scroll-divider ${showDivider ? 'visible' : 'hidden'}`} /> */}
          </>
        )}
      </div>
    </div>
  );
}