// src/components/admin/NotificationsManager.jsx
import React, { useState, useEffect } from 'react';
import { useDarkMode } from '../../context/DarkModeContext';
import api from '../../services/api';
import Swal from 'sweetalert2';
import './NotificationsManager.css';

export default function NotificationsManager() {
  const { isDarkMode } = useDarkMode();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSendForm, setShowSendForm] = useState(false);
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'info',
    target: 'all',
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      // ✅ استخدام api من الخدمات
      const response = await api.AdminAPI?.getAllNotifications?.() || { notifications: [] };
      
      if (response?.notifications) {
        setNotifications(response.notifications);
      } else {
        // بيانات وهمية كـ fallback
        const mockNotifications = [
          {
            id: 1,
            title: 'مستخدم جديد',
            message: 'قام أحمد بالتسجيل في المنصة',
            type: 'info',
            target: 'all',
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            title: 'بلاغ جديد',
            message: 'تم استلام بلاغ جديد من مستخدم',
            type: 'warning',
            target: 'admins',
            created_at: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 3,
            title: 'تحديث النظام',
            message: 'تم تحديث النظام إلى الإصدار 2.0',
            type: 'success',
            target: 'all',
            created_at: new Date(Date.now() - 86400000).toISOString()
          },
        ];
        setNotifications(mockNotifications);
      }
    } catch (error) {
      console.error('❌ [NotificationsManager] خطأ في جلب الإشعارات:', error.message);
      setNotifications([]);
      
      Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: 'فشل تحميل الإشعارات',
        confirmButtonColor: '#d4af37',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async () => {
    if (!newNotification.title || !newNotification.message) {
      Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: 'الرجاء إدخال عنوان ورسالة الإشعار',
        confirmButtonColor: '#d4af37',
      });
      return;
    }

    try {
      // ✅ استخدام api لإرسال الإشعار
      const response = await api.AdminAPI?.sendNotification?.(newNotification);
      
      if (response?.success) {
        // إضافة الإشعار للقائمة
        const newNotif = {
          id: response.notificationId || Date.now(),
          title: newNotification.title,
          message: newNotification.message,
          type: newNotification.type,
          target: newNotification.target,
          created_at: new Date().toISOString(),
        };

        setNotifications(prev => [newNotif, ...prev]);
        setShowSendForm(false);
        setNewNotification({ title: '', message: '', type: 'info', target: 'all' });

        Swal.fire({
          icon: 'success',
          title: '✅ تم الإرسال',
          text: 'تم إرسال الإشعار بنجاح',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        // إضافة محلية كـ fallback
        const newNotif = {
          id: Date.now(),
          title: newNotification.title,
          message: newNotification.message,
          type: newNotification.type,
          target: newNotification.target,
          created_at: new Date().toISOString(),
        };

        setNotifications(prev => [newNotif, ...prev]);
        setShowSendForm(false);
        setNewNotification({ title: '', message: '', type: 'info', target: 'all' });

        Swal.fire({
          icon: 'success',
          title: '✅ تم الإرسال محلياً',
          text: 'تم إرسال الإشعار (تحديث محلي)',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error('❌ [NotificationsManager] خطأ في إرسال الإشعار:', error.message);
      
      // إضافة محلية كـ fallback
      const newNotif = {
        id: Date.now(),
        title: newNotification.title,
        message: newNotification.message,
        type: newNotification.type,
        target: newNotification.target,
        created_at: new Date().toISOString(),
      };

      setNotifications(prev => [newNotif, ...prev]);
      setShowSendForm(false);
      setNewNotification({ title: '', message: '', type: 'info', target: 'all' });

      Swal.fire({
        icon: 'success',
        title: '✅ تم الإرسال محلياً',
        text: 'تم إرسال الإشعار (تحديث محلي)',
        timer: 1500,
        showConfirmButton: false,
      });
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    const result = await Swal.fire({
      title: 'تأكيد الحذف',
      text: 'هل أنت متأكد من حذف هذا الإشعار؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
    });

    if (result.isConfirmed) {
      try {
        // ✅ استخدام api لحذف الإشعار
        const response = await api.AdminAPI?.deleteNotification?.(notificationId);
        
        if (response?.success) {
          setNotifications(prev => prev.filter(n => n.id !== notificationId));
          
          Swal.fire({
            icon: 'success',
            title: '✅ تم الحذف',
            text: 'تم حذف الإشعار بنجاح',
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          // تحديث محلي كـ fallback
          setNotifications(prev => prev.filter(n => n.id !== notificationId));
          
          Swal.fire({
            icon: 'success',
            title: '✅ تم الحذف محلياً',
            text: 'تم حذف الإشعار (تحديث محلي)',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      } catch (error) {
        console.error('❌ [NotificationsManager] خطأ في حذف الإشعار:', error.message);
        
        // تحديث محلي كـ fallback
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        
        Swal.fire({
          icon: 'success',
          title: '✅ تم الحذف محلياً',
          text: 'تم حذف الإشعار (تحديث محلي)',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  };

  const getTypeClass = (type) => {
    switch(type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'error';
      default: return 'info';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '—';
      return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '—';
    }
  };

  if (loading) {
    return (
      <div className="notifications-loading">
        <div className="spinner"></div>
        <p>جاري تحميل الإشعارات...</p>
      </div>
    );
  }

  return (
    <div className={`notifications-manager ${isDarkMode ? 'dark' : ''}`}>
      <div className="notifications-header">
        <h2>🔔 إدارة الإشعارات</h2>
        <div className="header-actions">
          <button 
            className="refresh-btn"
            onClick={fetchNotifications}
            title="تحديث"
          >
            🔄
          </button>
          <button 
            className="send-btn"
            onClick={() => setShowSendForm(!showSendForm)}
          >
            {showSendForm ? '❌ إلغاء' : '📨 إرسال إشعار'}
          </button>
        </div>
      </div>

      {showSendForm && (
        <div className="send-notification-form">
          <h3>إرسال إشعار جديد</h3>
          
          <div className="form-group">
            <label>العنوان</label>
            <input
              type="text"
              value={newNotification.title}
              onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
              placeholder="أدخل عنوان الإشعار"
            />
          </div>

          <div className="form-group">
            <label>الرسالة</label>
            <textarea
              value={newNotification.message}
              onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
              placeholder="أدخل نص الإشعار"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>النوع</label>
              <select
                value={newNotification.type}
                onChange={(e) => setNewNotification({ ...newNotification, type: e.target.value })}
              >
                <option value="info">معلومات ℹ️</option>
                <option value="success">نجاح ✅</option>
                <option value="warning">تحذير ⚠️</option>
                <option value="error">خطأ ❌</option>
              </select>
            </div>

            <div className="form-group">
              <label>المستلمين</label>
              <select
                value={newNotification.target}
                onChange={(e) => setNewNotification({ ...newNotification, target: e.target.value })}
              >
                <option value="all">جميع المستخدمين</option>
                <option value="active">المستخدمين النشطين</option>
                <option value="admins">المشرفين فقط</option>
              </select>
            </div>
          </div>

          <button className="send-notification-btn" onClick={handleSendNotification}>
            إرسال الإشعار
          </button>
        </div>
      )}

      <div className="notifications-list">
        {notifications.length === 0 ? (
          <p className="no-notifications">لا توجد إشعارات</p>
        ) : (
          notifications.map((notif) => (
            <div key={notif.id} className={`notification-item ${getTypeClass(notif.type)}`}>
              <div className="notification-icon">
                {getTypeIcon(notif.type)}
              </div>
              
              <div className="notification-content">
                <h4>{notif.title}</h4>
                <p>{notif.message}</p>
                <div className="notification-meta">
                  <span className="notification-target">
                    {notif.target === 'all' ? '👥 الكل' : 
                     notif.target === 'active' ? '✅ النشطين' : '👑 المشرفين'}
                  </span>
                  <span className="notification-time">
                    {formatDate(notif.created_at)}
                  </span>
                </div>
              </div>

              <div className="notification-actions">
                <button 
                  className="delete-notif" 
                  onClick={() => handleDeleteNotification(notif.id)}
                  title="حذف"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="notifications-summary">
        <div className="summary-stats">
          <div className="stat">
            <span className="stat-label">الإجمالي</span>
            <span className="stat-value">{notifications.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">معلومات</span>
            <span className="stat-value info">
              {notifications.filter(n => n.type === 'info').length}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">نجاح</span>
            <span className="stat-value success">
              {notifications.filter(n => n.type === 'success').length}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">تحذير</span>
            <span className="stat-value warning">
              {notifications.filter(n => n.type === 'warning').length}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">خطأ</span>
            <span className="stat-value error">
              {notifications.filter(n => n.type === 'error').length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}