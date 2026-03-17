// src/pages/StoryViewer.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import './StoryViewer.css';

export default function StoryViewer({ userStories, onClose, onNext, onPrev }) {
  const { isDarkMode } = useDarkMode();
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const currentStory = userStories.stories?.[currentStoryIndex];

  // =====================================
  // للصور: استخدم مؤقت
  // =====================================
  useEffect(() => {
    if (currentStory?.media_type === 'video') {
      return;
    }

    const timer = setInterval(() => {
      setProgress((oldProgress) => {
        if (oldProgress >= 100) {
          handleNextStory();
          return 0;
        }
        return oldProgress + 2;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [currentStoryIndex, currentStory]);

  // =====================================
  // للفيديو: إعدادات التشغيل
  // =====================================
  useEffect(() => {
    if (currentStory?.media_type === 'video' && videoRef.current) {
      const video = videoRef.current;
      
      // تعيين الخصائص الأولية
      video.volume = volume;
      video.muted = isMuted;
      
      // محاولة التشغيل
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(error => {
            console.log("❌ فشل تشغيل الفيديو:", error);
            setIsPlaying(false);
          });
      }
      
      // تحديث الوقت
      const handleTimeUpdate = () => {
        setCurrentTime(video.currentTime);
        if (video.duration) {
          setProgress((video.currentTime / video.duration) * 100);
        }
      };
      
      // تحديث المدة
      const handleLoadedMetadata = () => {
        setDuration(video.duration);
      };
      
      // عند انتهاء الفيديو
      const handleEnded = () => {
        handleNextStory();
      };
      
      // عند التحميل
      video.addEventListener('timeupdate', handleTimeUpdate);
      video.addEventListener('loadedmetadata', handleLoadedMetadata);
      video.addEventListener('ended', handleEnded);
      
      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('loadedmetadata', handleLoadedMetadata);
        video.removeEventListener('ended', handleEnded);
        video.pause();
      };
    }
  }, [currentStoryIndex, currentStory]);

  // =====================================
  // Fullscreen
  // =====================================
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(err => console.log('❌ خطأ في ملء الشاشة:', err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(err => console.log('❌ خطأ في الخروج من ملء الشاشة:', err));
    }
  };

  // مراقبة تغيير وضع ملء الشاشة
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // =====================================
  // تحكمات الفيديو
  // =====================================
  const togglePlayPause = () => {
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

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      videoRef.current.muted = (newVolume === 0);
      setIsMuted(newVolume === 0);
    }
  };

  const handleSeek = (e) => {
    const seekTime = (parseFloat(e.target.value) / 100) * duration;
    if (videoRef.current) {
      videoRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // =====================================
  // التنقل بين القصص
  // =====================================
  const handleNextStory = () => {
    if (currentStoryIndex < (userStories.stories?.length || 1) - 1) {
      setCurrentStoryIndex(prev => prev + 1);
      setProgress(0);
      setCurrentTime(0);
    } else {
      onNext();
    }
  };

  const handlePrevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1);
      setProgress(0);
      setCurrentTime(0);
    } else {
      onPrev();
    }
  };

  // =====================================
  // النقر على الشاشة
  // =====================================
  const handleContainerClick = (e) => {
    if (e.target.closest('.story-controls') || 
        e.target.closest('.story-close') || 
        e.target.closest('.video-control-btn') ||
        e.target.closest('.volume-slider')) {
      return;
    }

    const clickX = e.clientX;
    const containerWidth = e.currentTarget.offsetWidth;

    if (clickX < containerWidth / 3) {
      handlePrevStory();
    } else if (clickX > (containerWidth * 2) / 3) {
      handleNextStory();
    } else {
      if (currentStory?.media_type === 'video') {
        setShowControls(!showControls);
      }
    }
  };

  if (!currentStory) return null;

  return (
    <div 
      ref={containerRef}
      className={`story-viewer-overlay ${isDarkMode ? 'dark-mode' : ''} ${isFullscreen ? 'fullscreen' : ''}`}
      onClick={handleContainerClick}
    >
      <div className="story-viewer-container">
        {/* شريط التقدم */}
        <div className="stories-progress-container">
          {userStories.stories?.map((_, index) => (
            <div 
              key={index} 
              className="story-progress-bar"
              style={{
                width: `${index === currentStoryIndex ? progress : index < currentStoryIndex ? 100 : 0}%`,
                backgroundColor: index === currentStoryIndex ? '#fff' : 'rgba(255,255,255,0.3)'
              }}
            />
          ))}
        </div>

        {/* الهيدر */}
        <div className="story-header">
          <img 
            src={userStories.user_photo} 
            alt={userStories.user_name} 
            className="story-user-photo"
          />
          <div className="story-user-info">
            <span className="story-user-name">{userStories.user_name}</span>
            <span className="story-time">
              {new Date(currentStory.created_at).toLocaleTimeString('ar-EG')}
            </span>
          </div>
          <button className="story-close" onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}>✕</button>
        </div>

        {/* المحتوى */}
        <div className="story-content">
          {currentStory.media_type === 'video' ? (
            <>
              <video 
                ref={videoRef}
                src={currentStory.media || currentStory.url}
                className="story-video"
                playsInline
                onClick={(e) => e.stopPropagation()}
              />
              
              {/* تحكمات الفيديو المتقدمة */}
              {showControls && (
                <div className="story-video-controls" onClick={(e) => e.stopPropagation()}>
                  
                  {/* شريط التقدم للفيديو */}
                  <div className="video-seek-bar">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={progress}
                      onChange={handleSeek}
                      className="seek-slider"
                    />
                    <div className="time-display">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                  </div>

                  <div className="controls-row">
                    {/* تشغيل/إيقاف */}
                    <button onClick={togglePlayPause} className="video-control-btn">
                      {isPlaying ? '⏸️' : '▶️'}
                    </button>

                    {/* التحكم في الصوت */}
                    <div 
                      className="volume-control"
                      onMouseEnter={() => setShowVolumeSlider(true)}
                      onMouseLeave={() => setShowVolumeSlider(false)}
                    >
                      <button onClick={toggleMute} className="video-control-btn">
                        {isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔈' : '🔊'}
                      </button>
                      {showVolumeSlider && (
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={volume}
                          onChange={handleVolumeChange}
                          className="volume-slider"
                        />
                      )}
                    </div>

                    {/* ملء الشاشة */}
                    <button onClick={toggleFullscreen} className="video-control-btn">
                      {isFullscreen ? '⤓' : '⤢'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <img 
              src={currentStory.media || currentStory.url} 
              alt="story" 
              className="story-image"
            />
          )}
        </div>

        {/* نص القصة */}
        {currentStory.text && (
          <div 
            className="story-text-overlay"
            style={{
              backgroundColor: currentStory.bg_color || 'rgba(0,0,0,0.5)',
              color: currentStory.text_color || '#ffffff'
            }}
          >
            {currentStory.text}
          </div>
        )}
      </div>
    </div>
  );
}