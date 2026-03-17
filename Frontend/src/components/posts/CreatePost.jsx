// src/components/posts/CreatePost.jsx
import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDarkMode } from '../../context/DarkModeContext';
import { usePosts } from '../../context/PostContext';
import api from '../../services/api';
import Swal from 'sweetalert2';
import './CreatePost.css';

export default function CreatePost({ onClose }) {
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const { addPost } = usePosts();
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [mediaOrientation, setMediaOrientation] = useState('landscape');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB
  const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

  // تحديد اتجاه الوسائط
  const getMediaOrientation = (file) => {
    return new Promise((resolve) => {
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(img.src);
          resolve(img.width > img.height ? 'landscape' : 'portrait');
        };
        img.onerror = () => resolve('landscape');
        img.src = URL.createObjectURL(file);
      } else if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          URL.revokeObjectURL(video.src);
          resolve(video.videoWidth > video.videoHeight ? 'landscape' : 'portrait');
        };
        video.onerror = () => resolve('landscape');
        video.src = URL.createObjectURL(file);
      } else {
        resolve('landscape');
      }
    });
  };

  const handleMediaChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileType = file.type.split('/')[0];
    
    if (fileType !== 'image' && fileType !== 'video') {
      Swal.fire({
        icon: 'error',
        title: 'نوع غير مدعوم',
        text: 'الرجاء اختيار صورة أو فيديو فقط',
        confirmButtonColor: '#d4af37',
      });
      return;
    }

    if (fileType === 'image' && file.size > MAX_IMAGE_SIZE) {
      Swal.fire({
        icon: 'error',
        title: 'حجم كبير',
        text: 'الصورة كبيرة جداً. الحد الأقصى 5 ميجابايت',
        confirmButtonColor: '#d4af37',
      });
      return;
    }

    if (fileType === 'video') {
      if (file.size > MAX_VIDEO_SIZE) {
        Swal.fire({
          icon: 'error',
          title: 'حجم كبير',
          text: 'الفيديو كبير جداً. الحد الأقصى 100 ميجابايت',
          confirmButtonColor: '#d4af37',
        });
        return;
      }

      const allowedVideoTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
      if (!allowedVideoTypes.includes(file.type)) {
        Swal.fire({
          icon: 'error',
          title: 'صيغة غير مدعومة',
          text: 'الصيغ المدعومة: MP4, MOV, AVI, WebM',
          confirmButtonColor: '#d4af37',
        });
        return;
      }
    }

    try {
      const orientation = await getMediaOrientation(file);
      setMediaOrientation(orientation);
    } catch (error) {
      console.error("❌ [CreatePost] خطأ في تحديد الاتجاه:", error.message);
    }

    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }

    const previewUrl = URL.createObjectURL(file);
    setMediaFile(file);
    setMediaPreview(previewUrl);
    setMediaType(fileType);
  };

  const handleRemoveMedia = () => {
    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
    setMediaOrientation('landscape');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content.trim() && !mediaFile) {
      Swal.fire({
        icon: 'warning',
        title: 'منشور فارغ',
        text: 'الرجاء كتابة محتوى أو إضافة وسائط',
        confirmButtonColor: '#d4af37',
      });
      return;
    }

    try {
      setLoading(true);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('content', content);
      
      if (mediaFile) {
        formData.append('media', mediaFile);
        formData.append('orientation', mediaOrientation);
      }

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, mediaType === 'video' ? 1000 : 300);

      const response = await api.createPost(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.success) {
        addPost(response.post);

        Swal.fire({
          icon: 'success',
          title: '✅ تم النشر',
          text: 'تم إنشاء المنشور بنجاح',
          timer: 1500,
          showConfirmButton: false,
        });

        if (mediaPreview) {
          URL.revokeObjectURL(mediaPreview);
        }

        setContent('');
        setMediaFile(null);
        setMediaPreview(null);
        setMediaType(null);
        setMediaOrientation('landscape');
        setUploadProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

        if (onClose) onClose();
      }
    } catch (error) {
      console.error('❌ [CreatePost] خطأ في النشر:', error.message);
      
      let errorMessage = 'فشل إنشاء المنشور';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Swal.fire({
        icon: 'error',
        title: '❌ خطأ',
        text: errorMessage,
        confirmButtonColor: '#d4af37',
      });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className={`create-post-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="create-post-header">
        <h3>📝 أنشئ منشوراً جديداً</h3>
        {onClose && (
          <button className="close-btn" onClick={onClose}>✕</button>
        )}
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="post-input-area">
          <div className="user-info">
            <img 
              src={user?.photo || '/default-avatar.png'} 
              alt={user?.name}
              className="user-avatar"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/default-avatar.png';
              }}
            />
            <span className="user-name">{user?.name}</span>
          </div>
          
          <textarea
            placeholder={`شارك بفائدة نافعة يا ${user?.name || 'صديقي'}...`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="3"
            disabled={loading}
          />
        </div>

        {mediaPreview && (
          <div className={`media-preview ${mediaOrientation}`}>
            {mediaType === 'image' ? (
              <img src={mediaPreview} alt="Preview" />
            ) : (
              <video src={mediaPreview} controls />
            )}
            <button 
              type="button" 
              className="remove-media" 
              onClick={handleRemoveMedia}
              disabled={loading}
            >
              ✕
            </button>
          </div>
        )}

        {loading && uploadProgress > 0 && (
          <div className="upload-progress">
            <div 
              className="progress-bar" 
              style={{ width: `${uploadProgress}%` }}
            ></div>
            <span className="progress-text">{uploadProgress}%</span>
          </div>
        )}

        <div className="post-actions">
          <label className={`media-btn ${loading ? 'disabled' : ''}`}>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*,video/mp4,video/quicktime,video/x-msvideo,video/webm"
              onChange={handleMediaChange}
              hidden
              disabled={loading}
            />
            <span className="icon">📷</span>
            <span className="text">
              {mediaType === 'video' ? '🎬 فيديو' : 'صورة / فيديو'}
            </span>
            <span className="size-limit">
              {mediaType === 'video' ? '(100MB)' : '(5MB)'}
            </span>
          </label>

          {mediaType === 'video' && (
            <div className="video-info">
              <span className="info-icon">ℹ️</span>
              <span className="info-text">
                الفيديو قد يستغرق وقتاً في الرفع حسب حجمه وسرعة اتصالك
              </span>
            </div>
          )}

          <button 
            type="submit" 
            className="publish-btn"
            disabled={loading || (!content.trim() && !mediaFile)}
          >
            {loading ? 'جاري النشر...' : 'نشر'}
          </button>
        </div>
      </form>
    </div>
  );
}