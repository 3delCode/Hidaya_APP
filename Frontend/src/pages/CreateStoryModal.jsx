// src/components/stories/CreateStoryModal.jsx
import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import './CreateStoryModal.css';

export default function CreateStoryModal({ onClose, onSuccess }) {
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [text, setText] = useState('');
  const [bgColor, setBgColor] = useState('#1a3b32');
  const [textColor, setTextColor] = useState('#ffffff');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const colors = [
    '#1a3b32', // أخضر غامق
    '#2a5e4a', // أخضر متوسط
    '#3a7e62', // أخضر فاتح
    '#d4af37', // ذهبي
    '#e6c45e', // ذهبي فاتح
    '#3498db', // أزرق
    '#9b59b6', // بنفسجي
    '#e74c3c', // أحمر
    '#f39c12', // برتقالي
    '#2c3e50', // كحلي
  ];

  const handleMediaChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      alert('الرجاء اختيار صورة أو فيديو');
      return;
    }

    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
    setMediaType(file.type.startsWith('image/') ? 'image' : 'video');
  };

  const handleRemoveMedia = () => {
    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview);
    }
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!mediaFile && !text) {
      alert('الرجاء إضافة صورة/فيديو أو نص');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      if (mediaFile) {
        formData.append('media', mediaFile);
      }
      if (text) {
        formData.append('text', text);
      }
      formData.append('bg_color', bgColor);
      formData.append('text_color', textColor);

      const response = await api.createStory(formData);

      if (response.success) {
        onSuccess(response.story);
        onClose();
      }
    } catch (error) {
      console.error('❌ خطأ في إنشاء القصة:', error);
      alert('فشل إنشاء القصة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="story-modal-overlay" onClick={onClose}>
      <div className={`story-modal ${isDarkMode ? 'dark-mode' : ''}`} onClick={e => e.stopPropagation()}>
        
        {/* الهيدر */}
        <div className="story-modal-header">
          <h2>➕ إضافة حالة جديدة</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* رفع الصورة/الفيديو */}
          <div className="story-media-upload">
            {mediaPreview ? (
              <div className="media-preview">
                {mediaType === 'image' ? (
                  <img src={mediaPreview} alt="Preview" />
                ) : (
                  <video src={mediaPreview} controls />
                )}
                <button 
                  type="button" 
                  className="remove-media" 
                  onClick={handleRemoveMedia}
                >
                  ✕
                </button>
              </div>
            ) : (
              <label className="upload-label">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*,video/*"
                  onChange={handleMediaChange}
                  hidden
                />
                <div className="upload-icon">📷</div>
                <span>اختر صورة أو فيديو</span>
                <small>اختياري</small>
              </label>
            )}
          </div>

          {/* إضافة نص */}
          <div className="story-text-input">
            <textarea
              placeholder="أضف نصاً للحالة (اختياري)..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows="3"
              style={{
                backgroundColor: bgColor,
                color: textColor,
                borderColor: textColor
              }}
            />
          </div>

          {/* اختيار الألوان */}
          <div className="story-color-picker">
            <label>لون الخلفية:</label>
            <div className="color-buttons">
              {colors.map(color => (
                <button
                  key={color}
                  type="button"
                  className={`color-btn ${bgColor === color ? 'active' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setBgColor(color)}
                />
              ))}
            </div>
          </div>

          <div className="story-color-picker">
            <label>لون النص:</label>
            <div className="color-buttons">
              <button
                type="button"
                className={`color-btn text-light ${textColor === '#ffffff' ? 'active' : ''}`}
                onClick={() => setTextColor('#ffffff')}
              >
                أبيض
              </button>
              <button
                type="button"
                className={`color-btn text-dark ${textColor === '#000000' ? 'active' : ''}`}
                onClick={() => setTextColor('#000000')}
              >
                أسود
              </button>
              <button
                type="button"
                className={`color-btn text-gold ${textColor === '#d4af37' ? 'active' : ''}`}
                onClick={() => setTextColor('#d4af37')}
              >
                ذهبي
              </button>
            </div>
          </div>

          {/* أزرار الإجراءات */}
          <div className="story-modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              إلغاء
            </button>
            <button 
              type="submit" 
              className="publish-btn"
              disabled={loading || (!mediaFile && !text)}
            >
              {loading ? 'جاري النشر...' : 'نشر الحالة'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}