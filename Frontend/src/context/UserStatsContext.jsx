// src/context/UserStatsContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import api from "../services/api";

const UserStatsContext = createContext(null);

export const useUserStats = () => {
  const context = useContext(UserStatsContext);
  if (!context) {
    throw new Error("useUserStats must be used within UserStatsProvider");
  }
  return context;
};

export const UserStatsProvider = ({ children }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    postsCount: 0,
    friendsCount: 0,
    followersCount: 0,
    followingCount: 0
  });
  const [loading, setLoading] = useState(false);

  // جلب كل الإحصائيات
  const fetchAllStats = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      console.log(`📊 [UserStats] جلب إحصائيات المستخدم ${user.id}`);
      
      // جلب المنشورات
      let postsCount = 0;
      try {
        const postsResponse = await api.getUserPosts(user.id);
        postsCount = postsResponse?.posts?.length || 0;
        console.log(`📝 [UserStats] عدد المنشورات: ${postsCount}`);
      } catch (error) {
        console.error("❌ [UserStats] خطأ في جلب المنشورات:", error.message);
      }
      
      // جلب الأصدقاء
      let friendsCount = 0;
      try {
        const friendsResponse = await api.getFriends();
        friendsCount = friendsResponse?.friends?.length || 0;
        console.log(`👥 [UserStats] عدد الأصدقاء: ${friendsCount}`);
      } catch (error) {
        console.log("ℹ️ [UserStats] Friends API غير متاح:", error.message);
      }
      
      setStats({
        postsCount,
        friendsCount,
        followersCount: user?.followers || 0,
        followingCount: user?.following || 0
      });
      
    } catch (error) {
      console.error("❌ [UserStats] خطأ عام في جلب الإحصائيات:", error.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.followers, user?.following]);

  // زيادة عدد المنشورات
  const incrementPostsCount = () => {
    setStats(prev => ({
      ...prev,
      postsCount: prev.postsCount + 1
    }));
  };

  // نقص عدد المنشورات
  const decrementPostsCount = () => {
    setStats(prev => ({
      ...prev,
      postsCount: Math.max(0, prev.postsCount - 1)
    }));
  };

  // زيادة عدد الأصدقاء
  const incrementFriendsCount = () => {
    setStats(prev => ({
      ...prev,
      friendsCount: prev.friendsCount + 1
    }));
  };

  // نقص عدد الأصدقاء
  const decrementFriendsCount = () => {
    setStats(prev => ({
      ...prev,
      friendsCount: Math.max(0, prev.friendsCount - 1)
    }));
  };

  // تحديث المتابعون
  const updateFollowersCount = (newCount) => {
    setStats(prev => ({
      ...prev,
      followersCount: newCount
    }));
  };

  // تحديث الـ following
  const updateFollowingCount = (newCount) => {
    setStats(prev => ({
      ...prev,
      followingCount: newCount
    }));
  };

  // جلب الإحصائيات عند تغيير المستخدم
  useEffect(() => {
    fetchAllStats();
  }, [fetchAllStats]);

  const value = {
    stats,
    loading,
    fetchAllStats,
    incrementPostsCount,
    decrementPostsCount,
    incrementFriendsCount,
    decrementFriendsCount,
    updateFollowersCount,
    updateFollowingCount
  };

  return (
    <UserStatsContext.Provider value={value}>
      {children}
    </UserStatsContext.Provider>
  );
};