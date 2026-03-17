// src/components/posts/CommentsModal.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { PostsAPI } from '../../services/api'; // ✅ استخدام PostsAPI
import './CommentsModal.css';
import AOS from "aos"

export default function CommentsModal({ postId, onClose, onCommentAdded }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      // ✅ استخدام PostsAPI
      const response = await PostsAPI.getComments(postId);
      if (response?.success) {
        setComments(response.comments || []);
        setCommentsCount(response.comments?.length || 0);
      }
    } catch (error) {
      console.error('❌ خطأ في جلب التعليقات:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      // ✅ استخدام PostsAPI
      const response = await PostsAPI.addComment(postId, newComment);
      
      if (response?.success) {
        setComments([response.comment, ...comments]);
        setCommentsCount(prev => prev + 1);
        setNewComment('');
        if (onCommentAdded) {
          onCommentAdded(response.comment);
        }
      }
    } catch (error) {
      console.error('❌ خطأ في إضافة التعليق:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // دالة للتحقق من أن التعليق لمستخدمنا
  const isMyComment = (commentUserId) => {
    return user?.id === commentUserId;
  };

  return (
    <div className="comments-modal-overlay" onClick={onClose}>
      <div className="comments-modal" onClick={e => e.stopPropagation()}>
        
        {/* ===== رأس النافذة ===== */}
        <div className="comments-modal-header">
          <h3>
            💬 التعليقات
            <span>{commentsCount}</span>
          </h3>
          <button className="close-modal-btn" onClick={onClose}>✕</button>
        </div>

        {/* ===== محتوى النافذة ===== */}
        <div className="comments-modal-content">
          
          {/* ===== قائمة التعليقات ===== */}
          <div className="comments-list">
            {loading ? (
              <div className="feed-loading" style={{ padding: '40px 20px' }}>
                <div className="spinner" style={{ width: '50px', height: '50px' }}></div>
                <p>جاري تحميل التعليقات...</p>
              </div>
            ) : comments.length > 0 ? (
              comments.map(comment => (
                <div 
                  key={comment.id} 
                  className={`single-comment ${isMyComment(comment.user_id) ? 'my-comment' : ''}`}
                >
                  <div className="comment-header">
                    <div className="comment-avatar">
                      {comment.user_photo ? (
                        <img src={comment.user_photo} alt={comment.name} />
                      ) : (
                        <div className="comment-avatar-placeholder">
                          {comment.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="comment-author-info">
                      <div className="comment-author-name">
                        {comment.name}
                        {isMyComment(comment.user_id) && (
                          <span style={{ color: '#d4af37', marginRight: '5px', fontSize: '0.9rem' }}>(أنت)</span>
                        )}
                      </div>
                      <div className="comment-time">
                        {formatDistanceToNow(new Date(comment.created_at), {
                          addSuffix: true,
                          locale: ar
                        })}
                      </div>
                    </div>
                  </div>
                  
                  <div className="comment-text">{comment.content}</div>
                  
                  <div className="comment-actions">
                    <button className="comment-action like">
                      👍 {comment.likes || 0}
                    </button>
                    <button className="comment-action reply">
                      ↩️ رد
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-posts" style={{ padding: '60px 20px' }}>
                <div className="no-posts-icon">💭</div>
                <p>لا توجد تعليقات بعد</p>
                <p className="no-posts-sub">
                  كن أول من يعلق يا {user?.name || 'صديقي'}!
                </p>
              </div>
            )}
          </div>

          {/* ===== إضافة تعليق جديد ===== */}
          <div className="add-comment-section">
            <div className="add-comment-header">
              <div className="add-comment-avatar">
                {user?.photo ? (
                  <img src={user.photo} alt={user.name} />
                ) : (
                  <div className="add-comment-avatar-placeholder">
                    {user?.name?.charAt(0) || '👤'}
                  </div>
                )}
              </div>
              <span>{user?.name || 'مستخدم'}</span>
            </div>
            
            <textarea
              className="add-comment-input"
              placeholder={`اكتب تعليقاً يا ${user?.name || 'صديقي'}...`}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows="3"
            />
            
            <button 
              className="add-comment-submit"
              onClick={handleSubmit}
              disabled={submitting || !newComment.trim()}
            >
              {submitting ? 'جاري النشر...' : '💬 نشر التعليق'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}