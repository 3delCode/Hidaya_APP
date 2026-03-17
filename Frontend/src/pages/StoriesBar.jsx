// src/components/stories/StoriesBar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import StoryViewer from './StoryViewer';
import CreateStoryModal from './CreateStoryModal';
import Swal from 'sweetalert2';
import './StoriesBar.css';

export default function StoriesBar() {
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [stories, setStories] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showViewer, setShowViewer] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await api.getFriendsStories();
      if (response.success) {
        setStories(response.stories);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب القصص:", error);
    }
  };

  const handleStoryClick = (userStories) => {
    setSelectedUser(userStories);
    setShowViewer(true);
    
    // تحديث حالة القصص (بعد المشاهدة)
    setTimeout(() => {
      setStories(prev => 
        prev.map(s => 
          s.user_id === userStories.user_id 
            ? { ...s, hasUnviewed: false } 
            : s
        )
      );
    }, 1000);
  };

  // ✅ فتح نافذة إنشاء قصة
  const handleCreateStory = () => {
    setShowCreateModal(true);
  };

  // ✅ بعد إنشاء القصة بنجاح
  const handleStoryCreated = (newStory) => {
    setShowCreateModal(false);
    fetchStories(); // تحديث القصص
    
    Swal.fire({
      icon: 'success',
      title: '✅ تم النشر',
      text: 'تم إضافة قصتك بنجاح',
      timer: 1500,
      showConfirmButton: false,
      background: isDarkMode ? '#1e293b' : '#fff',
      color: isDarkMode ? '#fff' : '#000',
      position: 'top-end',
      toast: true,
    });
  };

  return (
    <>
      <div className={`stories-bar ${isDarkMode ? 'dark-mode' : ''}`}>
        {/* قصة المستخدم نفسه - زر إضافة حالة */}
        <div className="story-item my-story" onClick={handleCreateStory}>
          <div className="story-avatar">
            {user?.photo ? (
              <img src={user.photo} alt={user.name} />
            ) : (
              <div className="avatar-placeholder">👤</div>
            )}
            <div className="story-plus">➕</div>
            <div className="story-ring"></div>
          </div>
          <span className="story-username">إضافة حالة</span>
        </div>

        {/* قصص الأصدقاء */}
        {stories.map(userStories => (
          <div 
            key={userStories.user_id} 
            className={`story-item ${
              userStories.hasUnviewed ? 'unviewed' : 'viewed'
            }`}
            onClick={() => handleStoryClick(userStories)}
          >
            <div className="story-avatar">
              <img src={userStories.user_photo} alt={userStories.user_name} />
              <div className="story-ring"></div>
            </div>
            <span className="story-username">{userStories.user_name}</span>
          </div>
        ))}
      </div>

      {/* مودال إنشاء قصة جديدة */}
      {showCreateModal && (
        <CreateStoryModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleStoryCreated}
        />
      )}

      {/* نافذة عرض القصص */}
      {showViewer && selectedUser && (
        <StoryViewer 
          userStories={selectedUser}
          onClose={() => setShowViewer(false)}
          onNext={() => {
            const currentIndex = stories.findIndex(s => s.user_id === selectedUser.user_id);
            if (currentIndex < stories.length - 1) {
              setSelectedUser(stories[currentIndex + 1]);
            } else {
              setShowViewer(false);
            }
          }}
          onPrev={() => {
            const currentIndex = stories.findIndex(s => s.user_id === selectedUser.user_id);
            if (currentIndex > 0) {
              setSelectedUser(stories[currentIndex - 1]);
            } else {
              setShowViewer(false);
            }
          }}
        />
      )}
    </>
  );
}