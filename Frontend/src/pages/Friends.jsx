// src/pages/Friends.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import api from "../services/api";
import ChatModal from "../components/ChatModal";
import Swal from "sweetalert2";
import "./Friends.css";

export default function Friends() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [activeTab, setActiveTab] = useState("friends");
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFriendForChat, setSelectedFriendForChat] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [showChatList, setShowChatList] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState(null);

  // ==================== دوال معالجة الأخطاء ====================

  const handleError = (error, defaultMessage = "حدث خطأ غير متوقع") => {
    if (!error) {
      console.error("❌ [Friends] خطأ: error is null or undefined");
      return defaultMessage;
    }

    let errorMessage = defaultMessage;
    let errorDetails = {};

    if (error.response) {
      const status = error.response.status;
      const serverMessage =
        error.response.data?.message || error.response.data?.error || "";

      errorDetails = { status, data: error.response.data };

      if (status === 400) errorMessage = serverMessage || "بيانات غير صحيحة";
      else if (status === 401) {
        errorMessage =
          serverMessage || "انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى";
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setTimeout(() => navigate("/login"), 2000);
      } else if (status === 403)
        errorMessage = serverMessage || "ليس لديك صلاحية للوصول";
      else if (status === 404)
        errorMessage = serverMessage || "الخدمة غير متوفرة";
      else if (status === 409) errorMessage = serverMessage || "بيانات مكررة";
      else if (status === 422)
        errorMessage = serverMessage || "بيانات غير صالحة";
      else if (status === 429) errorMessage = "طلبات كثيرة جداً، حاول بعد قليل";
      else if (status >= 500)
        errorMessage = serverMessage || "خطأ في السيرفر، حاول مرة أخرى لاحقاً";
      else errorMessage = serverMessage || `خطأ في السيرفر (${status})`;
    } else if (error.request) {
      errorDetails = { code: error.code };
      if (error.code === "ECONNABORTED") errorMessage = "انتهت مهلة الطلب";
      else if (error.code === "ERR_NETWORK")
        errorMessage = "لا يمكن الاتصال بالسيرفر";
      else errorMessage = "لا يمكن الاتصال بالسيرفر";
    } else if (error.message) {
      errorMessage = error.message;
    }

    console.error("❌ [Friends] تفاصيل الخطأ:", {
      message: errorMessage,
      details: errorDetails,
    });
    return errorMessage;
  };

  const showErrorAlert = (message) => {
    Swal.fire({
      icon: "error",
      title: "❌ خطأ",
      text: message,
      confirmButtonColor: "#d4af37",
      background: isDarkMode ? "#1e293b" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
      timer: 3000,
      timerProgressBar: true,
    });
  };

  const showSuccessAlert = (message) => {
    Swal.fire({
      icon: "success",
      title: "✅ تم",
      text: message,
      timer: 1500,
      showConfirmButton: false,
      background: isDarkMode ? "#1e293b" : "#fff",
      color: isDarkMode ? "#fff" : "#000",
    });
  };

  const showConfirmDialog = async (
    title,
    text,
    confirmButtonText = "نعم",
    cancelButtonText = "إلغاء",
  ) => {
    try {
      const result = await Swal.fire({
        title,
        text,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d4af37",
        cancelButtonColor: "#6c757d",
        confirmButtonText,
        cancelButtonText,
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
        reverseButtons: true,
      });
      return result.isConfirmed;
    } catch (error) {
      console.error("❌ [Friends] خطأ في عرض التأكيد:", error);
      return false;
    }
  };

  // ==================== دوال جلب البيانات ====================

  const fetchAllData = async () => {
    setError(null);
    setLoading(true);

    try {
      try {
        const friendsRes = await api.getFriends();
        if (friendsRes?.success) setFriends(friendsRes.friends || []);
        else setFriends([]);
      } catch (friendsError) {
        handleError(friendsError, "فشل تحميل قائمة الأصدقاء");
      }

      try {
        const requestsRes = await api.getFriendRequests();
        if (requestsRes?.success) setRequests(requestsRes.requests || []);
        else setRequests([]);
      } catch (requestsError) {
        handleError(requestsError, "فشل تحميل طلبات الصداقة");
      }

      try {
        const sentRes = await api.getSentRequests();
        if (sentRes?.success) setSentRequests(sentRes.sentRequests || []);
        else setSentRequests([]);
      } catch (sentError) {
        handleError(sentError, "فشل تحميل الطلبات المرسلة");
      }

      try {
        if (api.getRecentConversations) {
          const convRes = await api.getRecentConversations();
          if (convRes?.success) {
            setConversations(convRes.conversations || []);
            const totalUnread =
              convRes.conversations?.reduce(
                (acc, conv) => acc + (conv.unread_count || 0),
                0,
              ) || 0;
            setUnreadCount(totalUnread);
          }
        }
      } catch (convError) {
        handleError(convError, "فشل تحميل المحادثات");
      }
    } catch (error) {
      const errorMessage = handleError(error, "فشل تحميل البيانات");
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // ==================== دوال العمليات ====================

  // ✅ قبول طلب صداقة (مع استخدام userName في الرسالة)
  const handleAcceptRequest = async (userId, userName) => {
    try {
      const response = await api.acceptFriendRequest(userId);

      if (response?.success) {
        showSuccessAlert(`تم قبول طلب الصداقة من ${userName} بنجاح`);
        await fetchAllData();
        setActiveTab("friends");
      } else {
        throw new Error(response?.message || "فشل قبول الطلب");
      }
    } catch (error) {
      const errorMessage = handleError(error, "فشل قبول طلب الصداقة");
      showErrorAlert(errorMessage);
    }
  };

  // ✅ رفض طلب صداقة
  const handleRejectRequest = async (userId, userName) => {
    try {
      const confirmed = await showConfirmDialog(
        "تأكيد الرفض",
        `هل أنت متأكد من رفض طلب الصداقة من ${userName}؟`,
        "نعم، رفض",
        "إلغاء",
      );

      if (!confirmed) return;

      const response = await api.rejectFriendRequest(userId);

      if (response?.success) {
        showSuccessAlert(`تم رفض طلب الصداقة من ${userName}`);

        const requestsRes = await api.getFriendRequests();
        if (requestsRes?.success) {
          setRequests(requestsRes.requests || []);
        }
      } else {
        throw new Error(response?.message || "فشل رفض الطلب");
      }
    } catch (error) {
      const errorMessage = handleError(error, "فشل رفض طلب الصداقة");
      showErrorAlert(errorMessage);
    }
  };

  // ✅ إزالة صديق
  const handleRemoveFriend = async (userId, userName) => {
    try {
      const confirmed = await showConfirmDialog(
        "تأكيد الإزالة",
        `هل أنت متأكد من إزالة ${userName} من قائمة الأصدقاء؟`,
        "نعم، إزالة",
        "إلغاء",
      );

      if (!confirmed) return;

      const response = await api.removeFriend(userId);

      if (response?.success) {
        showSuccessAlert(`تم إزالة ${userName} من قائمة الأصدقاء`);

        const friendsRes = await api.getFriends();
        if (friendsRes?.success) {
          setFriends(friendsRes.friends || []);
        }
      } else {
        throw new Error(response?.message || "فشل إزالة الصديق");
      }
    } catch (error) {
      const errorMessage = handleError(error, "فشل إزالة الصديق");
      showErrorAlert(errorMessage);
    }
  };

  // ✅ إلغاء طلب مرسل
  const handleCancelRequest = async (userId, userName) => {
    try {
      const confirmed = await showConfirmDialog(
        "تأكيد الإلغاء",
        `هل أنت متأكد من إلغاء الطلب المرسل إلى ${userName}؟`,
        "نعم، إلغاء",
        "لا",
      );

      if (!confirmed) return;

      const response = await api.removeFriend(userId);

      if (response?.success) {
        showSuccessAlert(`تم إلغاء الطلب المرسل إلى ${userName}`);

        const sentRes = await api.getSentRequests();
        if (sentRes?.success) {
          setSentRequests(sentRes.sentRequests || []);
        }
      } else {
        throw new Error(response?.message || "فشل إلغاء الطلب");
      }
    } catch (error) {
      const errorMessage = handleError(error, "فشل إلغاء الطلب");
      showErrorAlert(errorMessage);
    }
  };

  const openChat = (friend) => {
    setSelectedFriendForChat(friend);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      console.error("❌ [Friends] خطأ في تنسيق التاريخ:", error);
      return "—";
    }
  };

  // ==================== التحميل ====================

  if (loading && friends.length === 0) {
    return (
      <div className="friends-loading">
        <div className="spinner"></div>
        <p>جاري تحميل الأصدقاء...</p>
      </div>
    );
  }

  // ==================== العرض ====================

  return (
    <div className="friends-page">
      <div className="friends-container">
        <div className="friends-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            🔙 رجوع
          </button>
          <h1>👥 الأصدقاء</h1>
          <button
            className={`chat-list-btn ${unreadCount > 0 ? "has-unread" : ""}`}
            onClick={() => setShowChatList(!showChatList)}
          >
            💬{" "}
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </button>
        </div>

        {/* عرض الخطأ إذا وجد */}
        {error && (
          <div className="error-banner">
            <span>⚠️ {error}</span>
            <button onClick={fetchAllData} className="retry-btn">
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* قائمة المحادثات الأخيرة */}
        {showChatList && (
          <div className="recent-chats">
            <h3>المحادثات الأخيرة</h3>
            {conversations.length > 0 ? (
              <div className="chats-list">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="chat-item"
                    onClick={() => {
                      const friend = friends.find((f) => f.id === conv.id) || {
                        id: conv.id,
                        name: conv.name,
                        photo: conv.photo,
                        role: conv.role,
                      };
                      openChat(friend);
                      setShowChatList(false);
                    }}
                  >
                    {/* صورة المحادثة مع شارة الأدمن */}
                    <div className="chat-item-avatar">
                      {conv.photo ? (
                        <img src={conv.photo} alt={conv.name} />
                      ) : (
                        <div className="avatar-placeholder-small">
                          {conv.name?.charAt(0)}
                        </div>
                      )}
                      {conv.role === "admin" && (
                        <span className="admin-badge-small" title="أدمن">
                          👑
                        </span>
                      )}
                    </div>

                    {/* معلومات المحادثة */}
                    <div className="chat-item-info">
                      <h4>
                        {conv.name}
                        {conv.role === "admin" && (
                          <span className="user-status-badge">أدمن</span>
                        )}
                      </h4>
                      <p className="last-message" title={conv.last_message}>
                        {conv.last_message || "لا توجد رسائل"}
                      </p>
                    </div>

                    {/* الوقت والإشعارات */}
                    <div className="chat-item-right">
                      {conv.last_message_time && (
                        <span className="chat-time">
                          {formatDate(conv.last_message_time)}
                        </span>
                      )}
                      {conv.unread_count > 0 && (
                        <span className="chat-unread-badge">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-chats">
                <p>لا توجد محادثات سابقة</p>
                <p className="start-chat">ابحث عن أصدقاء وابدأ محادثة!</p>
              </div>
            )}
          </div>
        )}

        <div className="welcome-message">
          <h3>مرحباً {user?.name || "صديقي"} 👋</h3>
        </div>

        <div className="friends-tabs">
          <button
            className={`tab ${activeTab === "friends" ? "active" : ""}`}
            onClick={() => setActiveTab("friends")}
          >
            أصدقائي ({friends.length})
          </button>
          <button
            className={`tab ${activeTab === "requests" ? "active" : ""}`}
            onClick={() => setActiveTab("requests")}
          >
            طلبات الصداقة ({requests.length})
          </button>
          <button
            className={`tab ${activeTab === "sent" ? "active" : ""}`}
            onClick={() => setActiveTab("sent")}
          >
            الطلبات المرسلة ({sentRequests.length})
          </button>
        </div>

        <div className="friends-content">
          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>جاري التحميل...</p>
            </div>
          )}

          {/* قائمة الأصدقاء مع زر الشات */}
          {activeTab === "friends" && !loading && (
            <div className="friends-list">
              {friends.length > 0 ? (
                friends.map((friend) => (
                  <div key={friend.id} className="friend-card">
                    <div
                      className="friend-avatar"
                      onClick={() => navigate(`/user-stats/${friend.id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      {friend.photo ? (
                        <img src={friend.photo} alt={friend.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {friend.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="friend-info">
                      <h3
                        onClick={() => navigate(`/user-stats/${friend.id}`)}
                        style={{ cursor: "pointer" }}
                      >
                        {friend.name}
                      </h3>
                      <p>{friend.bio || "لا يوجد وصف"}</p>
                      {friend.friends_since && (
                        <small>
                          أصدقاء منذ: {formatDate(friend.friends_since)}
                        </small>
                      )}
                    </div>

                    {/* أزرار الإجراءات مع الشات */}
                    <div className="friend-actions">
                      <button
                        className="chat-friend-btn"
                        onClick={() => openChat(friend)}
                        title="محادثة"
                      >
                        💬 شات
                      </button>
                      <button
                        className="remove-btn"
                        onClick={() =>
                          handleRemoveFriend(friend.id, friend.name)
                        }
                        title="إزالة الصديق"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-data">
                  <p>لا يوجد أصدقاء بعد</p>
                  <button
                    className="search-friends-btn"
                    onClick={() => navigate("/search-friends")}
                  >
                    🔍 ابحث عن أصدقاء
                  </button>
                </div>
              )}
            </div>
          )}

          {/* طلبات الصداقة الواردة - ✅ تم إضافة userName هنا */}
          {activeTab === "requests" && !loading && (
            <div className="requests-list">
              {requests.length > 0 ? (
                requests.map((request) => (
                  <div key={request.id} className="request-card">
                    <div
                      className="request-avatar"
                      onClick={() => navigate(`/user-stats/${request.id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      {request.photo ? (
                        <img src={request.photo} alt={request.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {request.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="request-info">
                      <h3
                        onClick={() => navigate(`/user-stats/${request.id}`)}
                        style={{ cursor: "pointer" }}
                      >
                        {request.name}
                      </h3>
                      {request.requested_at && (
                        <small>منذ: {formatDate(request.requested_at)}</small>
                      )}
                    </div>
                    <div className="request-actions">
                      <button
                        className="accept-btn"
                        onClick={() =>
                          handleAcceptRequest(request.id, request.name)
                        }
                      >
                        قبول
                      </button>
                      <button
                        className="reject-btn"
                        onClick={() =>
                          handleRejectRequest(request.id, request.name)
                        }
                      >
                        رفض
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-data">لا توجد طلبات صداقة</p>
              )}
            </div>
          )}

          {/* الطلبات المرسلة - ✅ تم إضافة userName هنا */}
          {activeTab === "sent" && !loading && (
            <div className="sent-list">
              {sentRequests.length > 0 ? (
                sentRequests.map((request) => (
                  <div key={request.id} className="sent-card">
                    <div
                      className="sent-avatar"
                      onClick={() => navigate(`/user-stats/${request.id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      {request.photo ? (
                        <img src={request.photo} alt={request.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {request.name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="sent-info">
                      <h3
                        onClick={() => navigate(`/user-stats/${request.id}`)}
                        style={{ cursor: "pointer" }}
                      >
                        {request.name}
                      </h3>
                      {request.sent_at && (
                        <small>أرسلت في: {formatDate(request.sent_at)}</small>
                      )}
                      <span className="pending-badge">⏳ في الانتظار</span>
                    </div>
                    <button
                      className="cancel-btn"
                      onClick={() =>
                        handleCancelRequest(request.id, request.name)
                      }
                    >
                      إلغاء
                    </button>
                  </div>
                ))
              ) : (
                <p className="no-data">لا توجد طلبات مرسلة</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* مودال المحادثة */}
      {selectedFriendForChat && (
        <ChatModal
          friend={selectedFriendForChat}
          onClose={() => {
            setSelectedFriendForChat(null);
            fetchAllData();
          }}
        />
      )}
    </div>
  );
}
