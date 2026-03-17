// src/pages/SavedPostsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import PostCard from '../components/posts/PostCard';
import './SavedPostsPage.css';

export default function SavedPostsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchSavedPosts();
  }, [user]);

  const fetchSavedPosts = async () => {
    try {
      setLoading(true);
      const response = await api.getSavedPosts();
      if (response.success) {
        setPosts(response.posts || []);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب المحفوظات:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostDeleted = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts(prev => 
      prev.map(p => p.id === updatedPost.id ? updatedPost : p)
    );
  };

  if (loading) {
    return (
      <div className="saved-loading">
        <div className="spinner"></div>
        <p>جاري تحميل المنشورات المحفوظة...</p>
      </div>
    );
  }

  return (
    <div className={`saved-posts-page ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="saved-container">
        
        {/* الهيدر */}
        <div className="saved-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <span>←</span> رجوع
          </button>
          <h1>
            <span className="header-icon">⭐</span>
            المنشورات المحفوظة
          </h1>
          <div className="header-count">{posts.length} منشور</div>
        </div>

        {/* قائمة المنشورات المحفوظة */}
        {posts.length === 0 ? (
          <div className="no-saved">
            <div className="no-saved-icon">📭</div>
            <h3>لا توجد منشورات محفوظة</h3>
            <p>قم بحفظ المنشورات التي تعجبك لتظهر هنا</p>
            <button 
              className="browse-posts-btn"
              onClick={() => navigate('/app')}
            >
              استعراض المنشورات
            </button>
          </div>
        ) : (
          <div className="saved-posts-list">
            {posts.map(post => (
              <PostCard
                key={post.id}
                post={post}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={handlePostDeleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}