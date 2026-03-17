// src/components/MediaViewer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import './MediaViewer.css';

export default function MediaViewer({ media, onClose, initialIndex = 0 }) {
  const { isDarkMode } = useDarkMode();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const videoRef = useRef(null);

  // لو في أكتر من وسيط (صورة/فيديو)
  const mediaList = Array.isArray(media) ? media : [media];
  const currentMedia = mediaList[currentIndex];

  // دالة للحصول على الرابط الكامل
  const getFullUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    if (url.startsWith('blob:')) return url;
    if (url.startsWith('data:')) return url;
    
    // إزالة أي تكرار في المسار
    const cleanUrl = url.replace('/images/images/', '/images/');
    
    return `http://localhost:5000${cleanUrl}`;
  };

  useEffect(() => {
    console.log("🎬 MediaViewer - Current media:", currentMedia);
    console.log("🎬 MediaViewer - URL:", currentMedia?.url);
    console.log("🎬 MediaViewer - Full URL:", getFullUrl(currentMedia?.url));
    setImageError(false);
  }, [currentMedia]);

  const handleNext = (e) => {
    e?.stopPropagation();
    if (currentIndex < mediaList.length - 1) {
      setIsLoading(true);
      setImageError(false);
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = (e) => {
    e?.stopPropagation();
    if (currentIndex > 0) {
      setIsLoading(true);
      setImageError(false);
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') handleNext(e);
    if (e.key === 'ArrowLeft') handlePrev(e);
    if (e.key === 'Escape') onClose();
    if (e.key === ' ') {
      e.preventDefault();
      if (videoRef.current) {
        if (videoRef.current.paused) {
          videoRef.current.play();
          setIsPlaying(true);
        } else {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      }
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex]);

  // إيقاف تشغيل الفيديو عند تغيير الوسيط
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
    setIsLoading(true);
  }, [currentIndex]);

  const handleVideoLoad = () => {
    console.log("✅ Video loaded successfully");
    setIsLoading(false);
  };

  const handleVideoError = (e) => {
    console.error("❌ Video failed to load:", e);
    setIsLoading(false);
  };

  const handleImageLoad = () => {
    console.log("✅✅✅ Image loaded SUCCESSFULLY:", getFullUrl(currentMedia?.url));
    setIsLoading(false);
    setImageError(false);
  };

  const handleImageError = (e) => {
    console.error("❌❌❌ Image failed to load:", currentMedia?.url);
    console.error("❌❌❌ Full URL tried:", getFullUrl(currentMedia?.url));
    setImageError(true);
    setIsLoading(false);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  if (!currentMedia) {
    console.error("❌ No current media");
    return null;
  }

  return (
    <div className={`media-viewer-overlay ${isDarkMode ? 'dark-mode' : ''}`} onClick={onClose}>
      <div className="media-viewer-container" onClick={e => e.stopPropagation()}>
        
        {/* رأس المعرض */}
        <div className="media-viewer-header">
          <span className="media-counter">
            {currentIndex + 1} / {mediaList.length}
          </span>
          <div className="media-header-actions">
            {currentMedia.type === 'video' && (
              <button className="media-play-btn" onClick={togglePlay} title={isPlaying ? 'إيقاف' : 'تشغيل'}>
                {isPlaying ? '⏸️' : '▶️'}
              </button>
            )}
            <button className="media-close-btn" onClick={onClose} title="إغلاق">✕</button>
          </div>
        </div>

        {/* زر السابق */}
        {mediaList.length > 1 && currentIndex > 0 && (
          <button className="media-nav-btn prev" onClick={handlePrev} title="السابق">←</button>
        )}

        {/* زر التالي */}
        {mediaList.length > 1 && currentIndex < mediaList.length - 1 && (
          <button className="media-nav-btn next" onClick={handleNext} title="التالي">→</button>
        )}

        {/* مؤشر التحميل */}
        {isLoading && (
          <div className="media-loader">
            <div className="spinner"></div>
          </div>
        )}

        {/* محتوى الوسيط */}
        <div className="media-viewer-content">
          {currentMedia.type === 'video' ? (
            <video 
              ref={videoRef}
              src={getFullUrl(currentMedia.url)}
              controls
              autoPlay
              playsInline
              className="media-viewer-video"
              onLoadedData={handleVideoLoad}
              onError={handleVideoError}
              onLoadStart={() => setIsLoading(true)}
              onWaiting={() => setIsLoading(true)}
              onPlaying={() => {
                setIsLoading(false);
                setIsPlaying(true);
              }}
            />
          ) : (
            <>
              {imageError ? (
                <div className="media-error">
                  <p>❌ تعذر تحميل الصورة</p>
                  <p className="media-error-url">{getFullUrl(currentMedia.url)}</p>
                  <button onClick={() => window.open(getFullUrl(currentMedia.url), '_blank')}>
                    فتح الرابط مباشرة
                  </button>
                  <button 
                    className="secondary" 
                    onClick={() => {
                      setImageError(false);
                      setIsLoading(true);
                      // Force reload
                      const img = new Image();
                      img.src = getFullUrl(currentMedia.url);
                    }}
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : (
                <img 
                  src={getFullUrl(currentMedia.url)} 
                  alt=""
                  className="media-viewer-image"
                  loading="lazy"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  onLoadStart={() => setIsLoading(true)}
                />
              )}
            </>
          )}
        </div>

        {/* معلومات إضافية */}
        <div className="media-viewer-footer">
          <span className="media-type">
            {currentMedia.type === 'video' ? '🎬 فيديو' : '📸 صورة'}
          </span>
          {currentMedia.timestamp && (
            <span className="media-date">
              {new Date(currentMedia.timestamp).toLocaleString('ar-EG')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}