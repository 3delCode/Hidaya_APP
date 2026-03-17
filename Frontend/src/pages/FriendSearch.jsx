// src/pages/FriendSearch.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Swal from "sweetalert2";
import "./FriendSearch.css";

export default function FriendSearch() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchType, setSearchType] = useState('all'); // all, name, phone

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) {
      Swal.fire({
        icon: "warning",
        title: "تنبيه",
        text: "الرجاء إدخال حرفين على الأقل للبحث",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await api.searchUsers(searchQuery.trim());

      if (response.success) {
        console.log("📦 نتائج البحث:", response.users);
        setSearchResults(response.users);
        setSearched(true);
        
        if (response.users.length === 0) {
          Swal.fire({
            icon: "info",
            title: "لا توجد نتائج",
            text: "لم يتم العثور على مستخدمين",
            confirmButtonColor: "#d4af37",
            timer: 2000,
          });
        }
      }
    } catch (error) {
      console.error("❌ خطأ في البحث:", error);
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "حدث خطأ في البحث",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId) => {
    try {
      console.log("📤 إرسال طلب صداقة للمستخدم:", userId);

      if (!userId || isNaN(Number(userId))) {
        console.error("❌ userId غير صالح:", userId);
        alert("خطأ في معرف المستخدم");
        return;
      }

      const response = await api.sendFriendRequest(userId);

      if (response.success) {
        setSearchResults((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, friendship_status: "pending" } : u,
          ),
        );
        
        Swal.fire({
          icon: "success",
          title: "✅ تم الإرسال",
          text: "تم إرسال طلب الصداقة",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("❌ خطأ في إرسال الطلب:", error);
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: error.message || "فشل إرسال طلب الصداقة",
        confirmButtonColor: "#d4af37",
      });
    }
  };

  const getFriendshipStatus = (status) => {
    switch (status) {
      case "pending":
        return { text: "⏳ في الانتظار", className: "pending-btn", disabled: true };
      case "accepted":
        return { text: "✅ صديق", className: "friends-btn", disabled: false };
      case "rejected":
        return { text: "❌ مرفوض", className: "rejected-btn", disabled: true };
      default:
        return { text: "➕ إضافة صديق", className: "add-friend-btn", disabled: false };
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // تنسيق رقم الهاتف للعرض
  const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    // لو الرقم 11 رقم، ننسقه 0100 000 0000
    if (phone.length === 11) {
      return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`;
    }
    return phone;
  };

  return (
    <div className="friend-search-page">
      <div className="friend-search-container">
        <div className="search-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← رجوع
          </button>
          <h1>🔍 البحث عن أصدقاء</h1>
          <div className="user-info">
            <span className="user-name-small">{user?.name}</span>
          </div>
        </div>

        <div className="search-box">
          <div className="search-tabs">
            <button 
              className={`search-tab ${searchType === 'all' ? 'active' : ''}`}
              onClick={() => setSearchType('all')}
            >
              الكل
            </button>
            <button 
              className={`search-tab ${searchType === 'name' ? 'active' : ''}`}
              onClick={() => setSearchType('name')}
            >
              👤 بالاسم
            </button>
            <button 
              className={`search-tab ${searchType === 'phone' ? 'active' : ''}`}
              onClick={() => setSearchType('phone')}
            >
              📱 برقم الموبايل
            </button>
          </div>

          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder={
                searchType === 'phone' 
                  ? "أدخل رقم الموبايل (مثال: 01000000000)" 
                  : "ابحث بالاسم أو رقم الموبايل..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="search-input"
              dir="rtl"
              inputMode={searchType === 'phone' ? 'numeric' : 'text'}
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="search-btn"
            >
              {loading ? "جاري البحث..." : "🔍 بحث"}
            </button>
          </div>
          {searchType === 'phone' && (
            <p className="phone-hint">يمكنك إدخال الرقم بدون مسافات أو شرطات</p>
          )}
        </div>

        <div className="search-results">
          {loading && (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>جاري البحث...</p>
            </div>
          )}

          {!loading && searched && searchResults.length === 0 && (
            <div className="no-results">
              <span className="no-results-icon">😕</span>
              <h3>لا توجد نتائج</h3>
              <p>لم نجد أي مستخدم بهذه البيانات</p>
            </div>
          )}

          {!loading && searchResults.length > 0 && (
            <div className="results-list">
              {searchResults.map((result) => {
                const statusInfo = getFriendshipStatus(result.friendship_status);

                return (
                  <div key={result.id} className="result-card">
                    <div
                      className="result-avatar"
                      onClick={() => navigate(`/user-stats/${result.id}`)}
                    >
                      {result.photo ? (
                        <img src={result.photo} alt={result.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {result.name?.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="result-info">
                      <h3>{result.name}</h3>
                      <p className="result-phone">
                        📱 {formatPhoneNumber(result.phone)}
                      </p>
                      <p className="result-bio">
                        {result.bio || "لا يوجد وصف"}
                      </p>
                    </div>

                    <div className="result-actions">
                      <button
                        className={statusInfo.className}
                        onClick={() => !statusInfo.disabled && handleSendRequest(result.id)}
                        disabled={statusInfo.disabled}
                      >
                        {statusInfo.text}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}