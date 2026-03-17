// src/components/ChatModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';
import api from '../services/api';
import io from 'socket.io-client';
import MediaViewer from './MediaViewer';
import './ChatModal.css';

const SOCKET_URL = 'http://localhost:5000';

export default function ChatModal({ friend, onClose }) {
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [mediaViewer, setMediaViewer] = useState({ open: false, media: null, index: 0 });
  
  // حالات التسجيل الصوتي
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  
  // حالات قائمة الخيارات
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showMessageMenu, setShowMessageMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
  const [deletingMessageId, setDeletingMessageId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // حالات التعديل
  const [editingMessage, setEditingMessage] = useState(null);
  const [editText, setEditText] = useState('');
  const [showEditInput, setShowEditInput] = useState(false);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const fileInputFileRef = useRef(null);

  // ✅ دالة تنسيق حجم الملف
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // ✅ دالة تحديد أيقونة الملف
  const getFileIcon = (fileName, fileType, fileCategory) => {
    if (fileCategory) {
      const icons = {
        image: '📸',
        video: '🎬',
        audio: '🎵',
        pdf: '📕',
        word: '📘',
        excel: '📊',
        powerpoint: '📽️',
        zip: '📦',
        file: '📁'
      };
      return icons[fileCategory] || '📁';
    }
    
    if (!fileName && !fileType) return '📁';
    
    const ext = fileName?.split('.').pop()?.toLowerCase();
    
    if (fileType?.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return '📸';
    if (fileType?.startsWith('video/') || ['mp4', 'mov', 'avi', 'webm'].includes(ext)) return '🎬';
    if (fileType?.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return '🎵';
    if (fileType?.includes('pdf') || ext === 'pdf') return '📕';
    if (fileType?.includes('word') || fileType?.includes('document') || ['doc', 'docx'].includes(ext)) return '📘';
    if (fileType?.includes('excel') || fileType?.includes('spreadsheet') || ['xls', 'xlsx'].includes(ext)) return '📊';
    if (fileType?.includes('powerpoint') || fileType?.includes('presentation') || ['ppt', 'pptx'].includes(ext)) return '📽️';
    if (fileType?.includes('zip') || fileType?.includes('compressed') || ['zip', 'rar', '7z'].includes(ext)) return '📦';
    
    return '📁';
  };

  // ✅ دالة تحديد لون الملف
  const getFileColor = (fileType, fileName, fileCategory) => {
    if (fileCategory) {
      const colors = {
        image: '#4a90e2',
        video: '#e24a4a',
        audio: '#4ae24a',
        pdf: '#ff6b6b',
        word: '#4a90e2',
        excel: '#4ae24a',
        powerpoint: '#ffaa00',
        zip: '#ffaa00'
      };
      return colors[fileCategory] || '#888';
    }
    
    const ext = fileName?.split('.').pop()?.toLowerCase();
    
    if (fileType?.startsWith('image/') || ['jpg', 'jpeg', 'png'].includes(ext)) return '#4a90e2';
    if (fileType?.startsWith('video/') || ['mp4', 'mov'].includes(ext)) return '#e24a4a';
    if (fileType?.startsWith('audio/') || ['mp3', 'wav'].includes(ext)) return '#4ae24a';
    if (fileType?.includes('pdf') || ext === 'pdf') return '#ff6b6b';
    if (fileType?.includes('word') || ['doc', 'docx'].includes(ext)) return '#4a90e2';
    if (fileType?.includes('excel') || ['xls', 'xlsx'].includes(ext)) return '#4ae24a';
    if (fileType?.includes('zip') || ['zip', 'rar'].includes(ext)) return '#ffaa00';
    
    return '#888';
  };

  // ✅ دالة تنسيق الوقت
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // ✅ جلب المحادثة السابقة
  useEffect(() => {
    const loadConversation = async () => {
      try {
        setLoading(true);
        console.log("📥 جاري جلب المحادثة مع:", friend.id);
        const response = await api.MessagesAPI?.getConversation(friend.id);
        console.log("📥 استجابة المحادثة:", response);
        
        if (response?.success) {
          const formattedMessages = response.messages.map(msg => ({
            ...msg,
            isMe: msg.sender === user.id
          }));
          setMessages(formattedMessages);
        }
      } catch (error) {
        console.error("❌ خطأ في جلب المحادثة:", error);
      } finally {
        setLoading(false);
      }
    };

    if (friend?.id) {
      loadConversation();
    }
  }, [friend?.id, user.id]);

  // ✅ الاتصال بالـ WebSocket
  useEffect(() => {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('✅ Connected to WebSocket');
      setIsConnected(true);
      newSocket.emit('register', user.id);
    });

    newSocket.on('private message', (messageData) => {
      if (messageData && messageData.from !== user.id) {
        setMessages(prev => [...prev, {
          id: messageData.id || Date.now(),
          text: messageData.message,
          sender: messageData.from,
          timestamp: new Date(messageData.timestamp),
          isMe: false,
          type: messageData.type || 'text',
          media: messageData.media,
          emoji: messageData.emoji,
          duration: messageData.duration,
          fileName: messageData.fileName,
          fileSize: messageData.fileSize,
          fileType: messageData.fileType,
          fileCategory: messageData.fileCategory,
          fileIcon: messageData.fileIcon
        }]);
      }
    });

    newSocket.on('typing', ({ from, isTyping }) => {
      if (from === friend.id) {
        setTyping(isTyping);
      }
    });

    newSocket.on('message deleted', ({ messageId }) => {
      console.log(`🗑️ رسالة محذوفة: ${messageId}`);
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { 
              ...msg, 
              text: '🚫 تم حذف الرسالة', 
              media: null, 
              file_name: null, 
              file_size: null, 
              file_type: null,
              isDeleted: true 
            }
          : msg
      ));
    });

    newSocket.on('message edited', ({ messageId, newText }) => {
      console.log(`✏️ رسالة معدلة: ${messageId}`);
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { 
              ...msg, 
              text: newText,
              edited: true,
              editedAt: new Date().toISOString()
            }
          : msg
      ));
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from WebSocket');
      setIsConnected(false);
    });

    return () => {
      newSocket.close();
    };
  }, [user.id, friend.id]);

  // ✅ تمرير لآخر رسالة
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ✅ تنظيف الذاكرة عند إغلاق الشات
  useEffect(() => {
    return () => {
      if (previewImage) URL.revokeObjectURL(previewImage);
      if (previewVideo) URL.revokeObjectURL(previewVideo);
      if (audioBlob) URL.revokeObjectURL(audioBlob);
    };
  }, []);

  // ✅ إرسال رسالة نصية
  const sendMessage = async () => {
    if (!inputMessage.trim() || !socket) return;

    try {
      const response = await api.MessagesAPI?.sendMessage(friend.id, inputMessage);
      
      if (response?.success) {
        socket.emit('private message', {
          to: friend.id,
          from: user.id,
          message: inputMessage,
          messageId: response.message?.id,
          timestamp: new Date(),
          type: 'text'
        });

        setMessages(prev => [...prev, {
          ...response.message,
          isMe: true
        }]);

        setInputMessage('');
      }
    } catch (error) {
      console.error("❌ خطأ في إرسال الرسالة:", error);
    }
  };

  // ✅ رفع صورة
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    
    const previewUrl = URL.createObjectURL(file);
    setPreviewImage(previewUrl);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await api.MessagesAPI.sendImage(friend.id, formData);
      if (response?.success) {
        console.log("✅ الصورة المرفوعة:", response.message);
        
        URL.revokeObjectURL(previewUrl);
        setPreviewImage(null);
        
        const newMessage = {
          ...response.message,
          isMe: true,
          media: response.message.fullUrl || response.message.media
        };
        
        setMessages(prev => [...prev, newMessage]);
        
        socket.emit('private message', {
          to: friend.id,
          from: user.id,
          message: '📸 صورة',
          messageId: response.message?.id,
          timestamp: new Date(),
          type: 'image',
          media: response.message.media
        });
      }
    } catch (error) {
      console.error("❌ خطأ في رفع الصورة:", error);
      URL.revokeObjectURL(previewUrl);
      setPreviewImage(null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ✅ رفع فيديو
  const handleVideoUpload = async (file) => {
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      alert("❌ حجم الفيديو كبير جداً. الحد الأقصى 50 ميجابايت");
      return;
    }

    setUploadingVideo(true);
    
    const videoUrl = URL.createObjectURL(file);
    setPreviewVideo(videoUrl);

    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await api.MessagesAPI.sendVideo(friend.id, formData);
      if (response?.success) {
        console.log("✅ الفيديو المرفوع:", response.message);
        
        URL.revokeObjectURL(videoUrl);
        setPreviewVideo(null);
        
        setMessages(prev => [...prev, {
          ...response.message,
          isMe: true
        }]);
        
        socket.emit('private message', {
          to: friend.id,
          from: user.id,
          message: '🎬 فيديو',
          messageId: response.message?.id,
          timestamp: new Date(),
          type: 'video',
          media: response.message?.media
        });
      }
    } catch (error) {
      console.error("❌ خطأ في رفع الفيديو:", error);
      alert("❌ فشل في رفع الفيديو");
      URL.revokeObjectURL(videoUrl);
      setPreviewVideo(null);
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  // ✅ معالجة اختيار الصورة
  const handleImageSelect = (e) => {
    handleImageUpload(e);
  };

  // ✅ معالجة اختيار الفيديو
  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    handleVideoUpload(file);
  };

  // ✅ إلغاء معاينة الصورة
  const cancelImagePreview = () => {
    if (previewImage) {
      URL.revokeObjectURL(previewImage);
      setPreviewImage(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const cancelVideoPreview = () => {
    if (previewVideo) {
      URL.revokeObjectURL(previewVideo);
      setPreviewVideo(null);
    }
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  // ✅ إرسال إيموجي
  const handleEmojiSelect = async (emoji) => {
    setShowEmoji(false);
    
    try {
      const response = await api.MessagesAPI.sendEmoji(friend.id, emoji);
      if (response?.success) {
        socket.emit('private message', {
          to: friend.id,
          from: user.id,
          message: emoji,
          messageId: response.message?.id,
          timestamp: new Date(),
          type: 'emoji',
          emoji: emoji
        });

        setMessages(prev => [...prev, {
          ...response.message,
          isMe: true
        }]);
      }
    } catch (error) {
      console.error("❌ خطأ في إرسال الإيموجي:", error);
    }
  };

  // ✅ فتح معرض الوسائط
  const openMediaViewer = (mediaItem) => {
    const allMedia = messages
      .filter(msg => msg.type === 'image' || msg.type === 'video')
      .map(msg => ({
        url: msg.media,
        type: msg.type,
        timestamp: msg.timestamp
      }));

    const currentIndex = allMedia.findIndex(m => m.url === mediaItem.media);
    
    setMediaViewer({
      open: true,
      media: allMedia,
      index: currentIndex >= 0 ? currentIndex : 0
    });
  };

  // ✅ مؤشر الكتابة
  const handleTyping = (isTyping) => {
    if (socket) {
      socket.emit('typing', {
        to: friend.id,
        from: user.id,
        isTyping
      });
    }
  };

  // ✅ دوال التسجيل الصوتي
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        if (audioChunksRef.current.length > 0) {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          setAudioBlob(audioBlob);
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(1000);
      setRecording(true);
      
      const startTime = Date.now();
      const timer = setInterval(() => {
        setRecordingTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

      mediaRecorderRef.current.timer = timer;

    } catch (error) {
      console.error("❌ خطأ في بدء التسجيل:", error);
      alert("لا يمكن الوصول إلى الميكروفون");
    }
  };

  const stopRecording = async () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      clearInterval(mediaRecorderRef.current.timer);
      setRecording(false);
    }
  };

  const sendAudioMessage = async () => {
    if (!audioBlob) return;

    if (audioBlob.size < 100) {
      alert("لم يتم تسجيل أي صوت");
      return;
    }

    setUploadingAudio(true);
    const formData = new FormData();
    
    const audioFile = new File([audioBlob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
    formData.append('audio', audioFile);
    formData.append('duration', recordingTime.toString());

    try {
      const response = await api.MessagesAPI.sendAudio(friend.id, formData, recordingTime);
      
      if (response?.success) {
        const newMessage = {
          ...response.message,
          isMe: true,
          duration: recordingTime,
          type: 'audio'
        };
        
        setMessages(prev => [...prev, newMessage]);
        
        socket.emit('private message', {
          to: friend.id,
          from: user.id,
          message: '🎵 رسالة صوتية',
          messageId: response.message?.id,
          timestamp: new Date(),
          type: 'audio',
          media: response.message?.media,
          duration: recordingTime
        });
        
        setAudioBlob(null);
        setRecordingTime(0);
      }
    } catch (error) {
      console.error("❌ خطأ في إرسال الصوت:", error);
      alert("فشل إرسال الرسالة الصوتية");
    } finally {
      setUploadingAudio(false);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      clearInterval(mediaRecorderRef.current.timer);
      setRecording(false);
    }
    setRecordingTime(0);
    setAudioBlob(null);
    audioChunksRef.current = [];
    
    if (mediaRecorderRef.current?.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  // ✅ رفع ملف
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      alert(`❌ حجم الملف كبير جداً. الحد الأقصى 100 ميجابايت`);
      return;
    }

    setUploadingFile(true);
    
    setPreviewFile({
      name: file.name,
      size: file.size,
      type: file.type
    });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.MessagesAPI.sendFile(friend.id, formData);
      
      if (response?.success) {
        const messageData = response.message;
        
        let displayType = 'file';
        if (file.type.startsWith('image/')) displayType = 'image';
        else if (file.type.startsWith('video/')) displayType = 'video';
        else if (file.type.startsWith('audio/')) displayType = 'audio';
        
        const newMessage = {
          ...messageData,
          isMe: true,
          type: displayType,
          displayType: displayType,
          media: messageData.fullUrl || messageData.media,
          file_name: file.name,
          file_size: file.size,
          file_type: file.type
        };
        
        setMessages(prev => [...prev, newMessage]);
        
        socket.emit('private message', {
          to: friend.id,
          from: user.id,
          message: file.name,
          messageId: messageData?.id,
          timestamp: new Date(),
          type: displayType,
          media: messageData?.media,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type
        });
        
        setPreviewFile(null);
      }
    } catch (error) {
      console.error("❌ خطأ في رفع الملف:", error);
      alert("فشل في رفع الملف");
    } finally {
      setUploadingFile(false);
      if (fileInputFileRef.current) fileInputFileRef.current.value = '';
    }
  };

  // =====================================
  // 🗑️ دوال حذف الرسائل
  // =====================================
  
  const openMessageMenu = (e, msg) => {
    e.stopPropagation();
    setSelectedMessage(msg);
    setMenuPosition({ x: e.clientX, y: e.clientY });
    setShowMessageMenu(true);
  };

  const handleDeleteMessage = async () => {
    if (!selectedMessage) return;

    setDeletingMessageId(selectedMessage.id);
    setShowDeleteConfirm(false);
    setShowMessageMenu(false);

    try {
      const response = await api.MessagesAPI.deleteMessage(selectedMessage.id);
      
      if (response?.success) {
        setMessages(prev => prev.map(msg => 
          msg.id === selectedMessage.id 
            ? { 
                ...msg, 
                text: '🚫 تم حذف الرسالة', 
                media: null, 
                file_name: null, 
                file_size: null, 
                file_type: null,
                isDeleted: true 
              }
            : msg
        ));

        socket.emit('message deleted', {
          messageId: selectedMessage.id,
          chatId: friend.id
        });
      }
    } catch (error) {
      console.error("❌ خطأ في حذف الرسالة:", error);
      alert("فشل حذف الرسالة");
    } finally {
      setDeletingMessageId(null);
      setSelectedMessage(null);
    }
  };

  // =====================================
  // ✏️ دوال تعديل الرسائل
  // =====================================
  
  const startEditing = (msg) => {
    setEditingMessage(msg);
    setEditText(msg.text);
    setShowEditInput(true);
    setShowMessageMenu(false);
  };

  const handleEditMessage = async () => {
    if (!editingMessage || !editText.trim()) return;

    try {
      const response = await api.MessagesAPI.editMessage(editingMessage.id, editText);
      
      if (response?.success) {
        setMessages(prev => prev.map(msg => 
          msg.id === editingMessage.id 
            ? { 
                ...msg, 
                text: editText,
                edited: true,
                editedAt: new Date().toISOString()
              }
            : msg
        ));

        socket.emit('message edited', {
          messageId: editingMessage.id,
          newText: editText,
          chatId: friend.id
        });

        setShowEditInput(false);
        setEditingMessage(null);
        setEditText('');
      }
    } catch (error) {
      console.error("❌ خطأ في تعديل الرسالة:", error);
      alert("فشل تعديل الرسالة");
    }
  };

  const cancelEdit = () => {
    setShowEditInput(false);
    setEditingMessage(null);
    setEditText('');
  };

  const emojis = ['😊', '😂', '❤️', '👍', '🎉', '😢', '🔥', '✨', '💯', '🤔', '👏', '🙏', '😍', '🥰', '😎', '🤣'];

  return (
    <div className="chat-modal-overlay" onClick={onClose}>
      <div className={`chat-modal ${isDarkMode ? 'dark-mode' : ''}`} onClick={e => e.stopPropagation()}>
        
        {/* رأس النافذة */}
        <div className="chat-header">
          <div className="chat-user-info">
            <div className="chat-avatar">
              {friend.photo ? (
                <img src={friend.photo} alt={friend.name} />
              ) : (
                <div className="avatar-placeholder">{friend.name?.charAt(0)}</div>
              )}
            </div>
            <div>
              <h3>{friend.name}</h3>
              <span className={`connection-status ${isConnected ? 'online' : 'offline'}`}>
                {isConnected ? '🟢 متصل' : '🔴 غير متصل'}
              </span>
            </div>
          </div>
          <button className="chat-close-btn" onClick={onClose}>✕</button>
        </div>

        {/* منطقة عرض الرسائل */}
        <div className="chat-messages">
          {loading ? (
            <div className="loading-messages">
              <div className="spinner-small"></div>
              <p>جاري تحميل المحادثة...</p>
            </div>
          ) : (
            <>
              {messages.length === 0 ? (
                <div className="no-messages">
                  <p>لا توجد رسائل سابقة</p>
                  <p className="start-chat">ابدأ المحادثة مع {friend.name}</p>
                </div>
              ) : (
                messages.map(msg => (
                  <div key={msg.id} className={`message ${msg.isMe ? 'me' : 'other'} ${msg.isDeleted ? 'deleted' : ''}`}>
                    <div className="message-content">
                      {/* زر القائمة (لرسائلي فقط) - يظهر لجميع الأنواع */}
                      {msg.isMe && !msg.isDeleted && (
                        <button 
                          className="message-menu-btn"
                          onClick={(e) => openMessageMenu(e, msg)}
                        >
                          ⋮
                        </button>
                      )}
                      
                      {/* رسالة محذوفة */}
                      {msg.isDeleted ? (
                        <div className="deleted-message">
                          <p>🚫 تم حذف الرسالة</p>
                        </div>
                      ) : (
                        <>
                          {/* الصور */}
                          {(msg.type === 'image' || msg.displayType === 'image') && (
                            <div className="message-image-container">
                              <img 
                                src={msg.media} 
                                alt="صورة"
                                className="message-image"
                                onClick={() => openMediaViewer(msg)}
                                onError={(e) => {
                                  console.error("❌ Image error:", msg.media);
                                  e.target.src = 'https://picsum.photos/200/200?random=' + Date.now();
                                }}
                              />
                              <span className="media-badge">📸</span>
                            </div>
                          )}
                          
                          {/* الفيديو */}
                          {(msg.type === 'video' || msg.displayType === 'video') && (
                            <div className="message-video-container">
                              <video 
                                src={msg.media}
                                controls
                                className="message-video"
                                onClick={() => openMediaViewer(msg)}
                                onMouseEnter={(e) => e.target.play()}
                                onMouseLeave={(e) => {
                                  e.target.pause();
                                  e.target.currentTime = 0;
                                }}
                                muted
                                loop
                              >
                                <source src={msg.media} type="video/mp4" />
                                متصفحك لا يدعم تشغيل الفيديو
                              </video>
                              <span className="media-badge">🎬</span>
                            </div>
                          )}
                          
                          {/* الصوت */}
                          {(msg.type === 'audio' || msg.displayType === 'audio') && (
                            <div className="message-audio-container">
                              <div className="audio-player">
                                <div className="audio-main-controls">
                                  <button 
                                    className="audio-play-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const audio = e.currentTarget.closest('.message-audio-container')?.querySelector('audio');
                                      if (audio) {
                                        if (audio.paused) {
                                          audio.play();
                                          e.currentTarget.textContent = '⏸️';
                                        } else {
                                          audio.pause();
                                          e.currentTarget.textContent = '▶️';
                                        }
                                      }
                                    }}
                                  >
                                    ▶️
                                  </button>
                                  
                                  <div className="audio-waveform">
                                    {[...Array(12)].map((_, i) => (
                                      <div 
                                        key={i} 
                                        className="wave-bar" 
                                        style={{ 
                                          height: `${Math.random() * 20 + 10}px`,
                                          animation: msg.isMe ? 'none' : undefined
                                        }}
                                      />
                                    ))}
                                  </div>
                                </div>

                                <div className="audio-time-info">
                                  <span className="audio-current-time">0:00</span>
                                  <span className="audio-duration">
                                    {msg.duration ? formatTime(msg.duration) : '0:00'}
                                  </span>
                                </div>

                                <div className="audio-progress-container">
                                  <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value="0" 
                                    className="audio-progress-slider"
                                    onChange={(e) => {
                                      const audio = e.currentTarget.closest('.message-audio-container')?.querySelector('audio');
                                      if (audio && audio.duration) {
                                        audio.currentTime = (e.target.value / 100) * audio.duration;
                                      }
                                    }}
                                  />
                                </div>

                                {msg.file_size && (
                                  <div className="audio-file-size">
                                    {formatFileSize(msg.file_size)}
                                  </div>
                                )}

                                <audio 
                                  src={msg.media} 
                                  preload="metadata"
                                  style={{ display: 'none' }}
                                  onTimeUpdate={(e) => {
                                    const container = e.currentTarget.closest('.message-audio-container');
                                    const currentTimeSpan = container?.querySelector('.audio-current-time');
                                    const progressSlider = container?.querySelector('.audio-progress-slider');
                                    
                                    if (currentTimeSpan) {
                                      const minutes = Math.floor(e.currentTarget.currentTime / 60);
                                      const seconds = Math.floor(e.currentTarget.currentTime % 60);
                                      currentTimeSpan.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
                                    }
                                    
                                    if (progressSlider && e.currentTarget.duration) {
                                      const progress = (e.currentTarget.currentTime / e.currentTarget.duration) * 100;
                                      progressSlider.value = progress;
                                    }
                                  }}
                                  onLoadedMetadata={(e) => {
                                    const container = e.currentTarget.closest('.message-audio-container');
                                    const durationSpan = container?.querySelector('.audio-duration');
                                    if (durationSpan && e.currentTarget.duration) {
                                      const minutes = Math.floor(e.currentTarget.duration / 60);
                                      const seconds = Math.floor(e.currentTarget.duration % 60);
                                      durationSpan.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
                                    }
                                  }}
                                  onPlay={(e) => {
                                    const container = e.currentTarget.closest('.message-audio-container');
                                    const playBtn = container?.querySelector('.audio-play-btn');
                                    if (playBtn) playBtn.textContent = '⏸️';
                                  }}
                                  onPause={(e) => {
                                    const container = e.currentTarget.closest('.message-audio-container');
                                    const playBtn = container?.querySelector('.audio-play-btn');
                                    if (playBtn) playBtn.textContent = '▶️';
                                  }}
                                  onEnded={(e) => {
                                    const container = e.currentTarget.closest('.message-audio-container');
                                    const playBtn = container?.querySelector('.audio-play-btn');
                                    const progressSlider = container?.querySelector('.audio-progress-slider');
                                    if (playBtn) playBtn.textContent = '▶️';
                                    if (progressSlider) progressSlider.value = 0;
                                  }}
                                />
                              </div>
                              <span className="media-badge">🎵</span>
                            </div>
                          )}
                          
                          {/* الملفات العادية */}
                          {msg.type === 'file' && msg.displayType === 'file' && (
                            <div className="message-file-container">
                              <a 
                                href={msg.media} 
                                download={msg.file_name || 'file'}
                                className="file-link"
                                style={{ borderLeftColor: getFileColor(msg.file_type, msg.file_name, msg.fileCategory) }}
                              >
                                <span className="file-icon">{getFileIcon(msg.file_name, msg.file_type, msg.fileCategory)}</span>
                                <div className="file-details">
                                  <span className="file-name">{msg.file_name || msg.text}</span>
                                  <div className="file-meta">
                                    {msg.file_size && (
                                      <span className="file-size">{formatFileSize(msg.file_size)}</span>
                                    )}
                                    <span className="file-type-badge">
                                      {msg.file_name?.split('.').pop()?.toUpperCase() || 'FILE'}
                                    </span>
                                  </div>
                                </div>
                                <span className="download-icon">⬇️</span>
                              </a>
                              <span className="media-badge">{getFileIcon(msg.file_name, msg.file_type, msg.fileCategory)}</span>
                            </div>
                          )}
                          
                          {/* إيموجي */}
                          {msg.type === 'emoji' && (
                            <div className="message-emoji">
                              {msg.emoji || msg.text}
                            </div>
                          )}
                          
                          {/* نص */}
                          {msg.type === 'text' && (
                            <p>{msg.text}</p>
                          )}
                        </>
                      )}
                      
                      <span className="message-time">
                        {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                        {msg.edited && <span className="edited-mark">(تم التعديل)</span>}
                      </span>
                    </div>
                  </div>
                ))
              )}
              {typing && (
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* معاينة الملفات */}
        {(previewImage || previewVideo || previewFile) && (
          <div className="preview-container">
            {previewImage && (
              <div className="preview-item">
                <img src={previewImage} alt="معاينة" className="preview-image" />
                <button className="remove-preview" onClick={cancelImagePreview}>✕</button>
                <span className="preview-label">صورة</span>
              </div>
            )}
            {previewVideo && (
              <div className="preview-item">
                <video src={previewVideo} controls className="preview-video" />
                <button className="remove-preview" onClick={cancelVideoPreview}>✕</button>
                <span className="preview-label">فيديو</span>
              </div>
            )}
            {previewFile && !uploadingFile && (
              <div className="preview-item">
                <span className="file-icon">{getFileIcon(previewFile.name, previewFile.type)}</span>
                <div className="file-info">
                  <span className="file-name">{previewFile.name}</span>
                  <span className="file-size">{formatFileSize(previewFile.size)}</span>
                </div>
                <button className="remove-preview" onClick={() => setPreviewFile(null)}>✕</button>
                <span className="preview-label">ملف</span>
              </div>
            )}
          </div>
        )}

        {/* واجهة رفع الملف */}
        {uploadingFile && (
          <div className="uploading-container">
            <div className="uploading-spinner"></div>
            <span>جاري رفع الملف...</span>
          </div>
        )}

        {/* واجهة التسجيل الصوتي */}
        {recording && (
          <div className="recording-container">
            <div className="recording-indicator">
              <span className="recording-dot"></span>
              <span className="recording-time">{formatTime(recordingTime)}</span>
            </div>
            <button className="cancel-recording" onClick={cancelRecording}>✕</button>
          </div>
        )}

        {audioBlob && !recording && (
          <div className="audio-preview-container">
            <audio controls src={URL.createObjectURL(audioBlob)} />
            <div className="audio-info">
              <span>{(audioBlob.size / 1024).toFixed(2)} KB</span>
              <span>{formatTime(recordingTime)}</span>
            </div>
            <div className="audio-preview-actions">
              <button onClick={sendAudioMessage} disabled={uploadingAudio}>
                {uploadingAudio ? 'جاري الإرسال...' : 'إرسال'}
              </button>
              <button onClick={() => setAudioBlob(null)}>إلغاء</button>
            </div>
          </div>
        )}

        {/* صندوق كتابة الرسالة */}
        <div className="chat-input-area">
          <div className="input-tools">
            <button 
              className={`tool-btn ${uploading ? 'uploading' : ''}`}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || uploadingVideo || uploadingAudio || uploadingFile || recording}
              title="صورة"
            >
              {uploading ? '⏳' : '📷'}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
            </button>
            
            <button 
              className={`tool-btn ${uploadingVideo ? 'uploading' : ''}`}
              onClick={() => videoInputRef.current?.click()}
              disabled={uploading || uploadingVideo || uploadingAudio || uploadingFile || recording}
              title="فيديو"
            >
              {uploadingVideo ? '⏳' : '🎬'}
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                style={{ display: 'none' }}
              />
            </button>
            
            <button 
              className={`tool-btn ${uploadingFile ? 'uploading' : ''}`}
              onClick={() => fileInputFileRef.current?.click()}
              disabled={uploading || uploadingVideo || uploadingAudio || uploadingFile || recording}
              title="ملف"
            >
              {uploadingFile ? '⏳' : '📎'}
              <input
                ref={fileInputFileRef}
                type="file"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </button>
            
            <button 
              className={`tool-btn ${recording ? 'recording' : ''}`}
              onClick={recording ? stopRecording : startRecording}
              disabled={uploading || uploadingVideo || uploadingAudio || uploadingFile}
              title={recording ? 'إيقاف' : 'تسجيل صوت'}
            >
              {recording ? '⏹️' : '🎤'}
            </button>
            
            <button 
              className="tool-btn" 
              onClick={() => setShowEmoji(!showEmoji)}
              disabled={recording}
              title="إيموجي"
            >
              😊
            </button>
          </div>
          
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onFocus={() => !recording && handleTyping(true)}
            onBlur={() => !recording && handleTyping(false)}
            onKeyPress={(e) => e.key === 'Enter' && !recording && sendMessage()}
            placeholder={
              uploading ? 'رفع صورة...' : 
              uploadingVideo ? 'رفع فيديو...' : 
              uploadingAudio ? 'إرسال صوت...' :
              uploadingFile ? 'رفع ملف...' :
              recording ? 'تسجيل...' :
              'اكتب رسالتك...'
            }
            disabled={!isConnected || uploading || uploadingVideo || uploadingAudio || uploadingFile || recording}
          />
          <button 
            onClick={sendMessage} 
            disabled={!inputMessage.trim() || !isConnected || uploading || uploadingVideo || uploadingAudio || uploadingFile || recording}
            className="send-btn"
            title="إرسال"
          >
            ➤
          </button>
        </div>

        {/* لوحة الإيموجي */}
        {showEmoji && !recording && (
          <div className="emoji-picker">
            {emojis.map(emoji => (
              <button key={emoji} onClick={() => handleEmojiSelect(emoji)}>
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* قائمة خيارات الرسالة */}
      {showMessageMenu && selectedMessage && (
        <div 
          className="message-menu"
          style={{ 
            position: 'fixed', 
            top: menuPosition.y, 
            left: menuPosition.x,
            zIndex: 1000
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {selectedMessage.type === 'text' && !selectedMessage.isDeleted && (
            <button onClick={() => startEditing(selectedMessage)}>
              ✏️ تعديل
            </button>
          )}
          {!selectedMessage.isDeleted && (
            <button onClick={() => setShowDeleteConfirm(true)}>
              🗑️ حذف
            </button>
          )}
        </div>
      )}

      {/* نافذة تأكيد الحذف */}
      {showDeleteConfirm && (
        <div className="confirm-dialog-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>تأكيد الحذف</h3>
            <p>هل أنت متأكد من حذف هذه الرسالة؟</p>
            <div className="confirm-dialog-actions">
              <button onClick={handleDeleteMessage} className="confirm-delete-btn">
                نعم
              </button>
              <button onClick={() => setShowDeleteConfirm(false)} className="cancel-btn">
                لا
              </button>
            </div>
          </div>
        </div>
      )}

      {/* واجهة تعديل الرسالة */}
      {showEditInput && editingMessage && (
        <div className="edit-message-container" onClick={cancelEdit}>
          <div className="edit-message-box" onClick={(e) => e.stopPropagation()}>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="edit-textarea"
              autoFocus
              rows={3}
            />
            <div className="edit-actions">
              <button onClick={handleEditMessage} className="save-edit-btn">
                حفظ
              </button>
              <button onClick={cancelEdit} className="cancel-edit-btn">
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* معرض الوسائط */}
      {mediaViewer.open && (
        <MediaViewer 
          media={mediaViewer.media}
          initialIndex={mediaViewer.index}
          onClose={() => setMediaViewer({ open: false, media: null, index: 0 })}
        />
      )}
    </div>
  );
}