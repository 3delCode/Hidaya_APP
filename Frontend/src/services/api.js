// src/services/api.js
import axios from "axios";

// ==================== إعدادات السيرفر ====================
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ==================== إنشاء instance محوري ====================
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 60000, // 60 ثانية للفيديو
  withCredentials: true,
});

// ==================== دوال مساعدة ====================
const handleApiError = (error) => {
  const errorMessage =
    error.response?.data?.message || error.message || "حدث خطأ في الاتصال";
  console.error("❌ [API] خطأ:", errorMessage);
  throw error;
};

const formatImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("blob:")) return imagePath;
  
  // ✅ إضافة سطر واحد فقط لإزالة أي تكرار
  const cleanPath = imagePath.replace('/images/images/', '/images/');
  
  const baseUrl = API_URL.replace("/api", "");
  const finalPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  
  return `${baseUrl}${finalPath}`;
};

// ==================== Interceptor للطلبات ====================
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      // تأكد إن التوكن دايماً معاه Bearer
      config.headers.Authorization = token.startsWith("Bearer ")
        ? token
        : `Bearer ${token}`;
    }

    // لو request form-data، متحطش Content-Type (axios هيظبطها)
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    console.log(`📤 [API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("❌ [API] خطأ في الطلب:", error);
    return Promise.reject(error);
  },
);

// ==================== Interceptor للردود ====================
apiClient.interceptors.response.use(
  (response) => {
    console.log(`📥 [API] ✅ ${response.config.url}`, response.status);
    return response;
  },
  (error) => {
    if (error.response) {
      // السيرفر رد بخطأ
      console.error(`❌ [API] ${error.response.status}`, error.response.data);

      if (error.response.status === 401) {
        console.log("🔒 [API] توكن غير صالح - تسجيل خروج تلقائي");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    } else if (error.request) {
      // مفيش رد من السيرفر
      console.error("❌ [API] السيرفر غير متاح (Network Error)", error.message);
    } else {
      // خطأ في إعداد الطلب
      console.error("❌ [API] خطأ في إعداد الطلب", error.message);
    }
    return Promise.reject(error);
  },
);

// ==================== AUTH - المصادقة ====================
const AuthAPI = {
  login: async (phone, password) => {
    try {
      console.log("📤 [AuthAPI] محاولة تسجيل الدخول:", phone);
      const response = await apiClient.post("/auth/login", { phone, password });

      if (response.data.success && response.data.token && response.data.user) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        return {
          success: true,
          token: response.data.token,
          user: response.data.user,
        };
      }
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  signup: async (userData) => {
    try {
      console.log("📤 [AuthAPI] تسجيل جديد...");
      const response = await apiClient.post("/auth/signup", userData);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  signupWithPhoto: async (formData) => {
    try {
      console.log("📤 [AuthAPI] تسجيل جديد مع صورة...");
      const response = await apiClient.post("/auth/signup", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  verifyOTP: async (phone, otp) => {
    try {
      console.log("📤 [AuthAPI] التحقق من OTP...");
      const response = await apiClient.post("/auth/verify-otp", { phone, otp });

      if (response.data.success && response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  resendOTP: async (phone) => {
    try {
      console.log("📤 [AuthAPI] إعادة إرسال OTP...");
      const response = await apiClient.post("/auth/resend-otp", { phone });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  logout: async () => {
    try {
      console.log("📤 [AuthAPI] تسجيل الخروج...");
      await apiClient.post("/auth/logout", {});
    } catch (error) {
      console.error("❌ [AuthAPI] خطأ في تسجيل الخروج:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  },

  forgotPassword: async (phone) => {
    try {
      console.log("📤 [AuthAPI] طلب إعادة تعيين كلمة المرور:", phone);
      const response = await apiClient.post("/auth/forgot-password", { phone });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  verifyResetOTP: async (phone, otp) => {
    try {
      console.log("📤 [AuthAPI] التحقق من OTP لإعادة التعيين...");
      const response = await apiClient.post("/auth/verify-reset-otp", {
        phone,
        otp,
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  resetPassword: async (resetToken, newPassword, confirmPassword) => {
    try {
      console.log("📤 [AuthAPI] إعادة تعيين كلمة المرور...");
      const response = await apiClient.post("/auth/reset-password", {
        resetToken,
        newPassword,
        confirmPassword,
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
};

// ==================== USERS - المستخدمين ====================
const UsersAPI = {
  // جلب الملف الشخصي للمستخدم الحالي
  getProfile: async () => {
    try {
      console.log("👤 [UsersAPI] جلب الملف الشخصي...");
      const response = await apiClient.get("/users/profile");

      if (response.data.success && response.data.user) {
        response.data.user.photo = formatImageUrl(response.data.user.photo);
        response.data.user.banner = formatImageUrl(response.data.user.banner);
      }
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // جلب ملف مستخدم معين (للمشاهدة)
  getUserProfile: async (userId) => {
    try {
      console.log(`👤 [UsersAPI] جلب ملف المستخدم: ${userId}`);
      const response = await apiClient.get(`/users/${userId}/profile`);

      if (response.data.success && response.data.user) {
        response.data.user.photo = formatImageUrl(response.data.user.photo);
        response.data.user.banner = formatImageUrl(response.data.user.banner);
      }
      return response.data;
    } catch (error) {
      console.error("❌ [UsersAPI] خطأ في جلب ملف المستخدم:", error);
      return {
        success: false,
        user: null,
        message: error.response?.data?.message || error.message,
      };
    }
  },

  // جلب إحصائيات المستخدم
  getUserStats: async (userId) => {
    try {
      console.log(`📊 [UsersAPI] جلب إحصائيات المستخدم: ${userId}`);
      const response = await apiClient.get(`/users/${userId}/stats`);

      return {
        success: true,
        stats: response.data.stats || response.data.data || {},
      };
    } catch (error) {
      console.error("❌ [UsersAPI] خطأ في جلب إحصائيات المستخدم:", error);
      return {
        success: false,
        stats: {
          postsCount: 0,
          friendsCount: 0,
          competitionsCount: 0,
          totalScore: 0,
          avgScore: 0,
          bestScore: 0,
        },
        error: error.message,
      };
    }
  },

  // جلب منشورات المستخدم
  getUserPosts: async (userId) => {
    try {
      console.log(`📥 [UsersAPI] جلب منشورات المستخدم: ${userId}`);
      const response = await apiClient.get(`/users/${userId}/posts`);

      if (response.data.success && response.data.posts) {
        response.data.posts = response.data.posts.map((post) => ({
          ...post,
          user_photo: formatImageUrl(post.user_photo),
          image: post.image ? formatImageUrl(post.image) : null,
          video: post.video ? formatImageUrl(post.video) : null,
        }));
      }
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // تحديث الصورة الشخصية
  updatePhoto: async (formData) => {
    try {
      console.log("📸 [UsersAPI] رفع صورة شخصية...");
      const response = await apiClient.post("/users/profile/photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      if (response.data.success && response.data.photo) {
        response.data.photo = formatImageUrl(response.data.photo);
      }
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // حذف الصورة الشخصية
  deletePhoto: async () => {
    try {
      console.log("🗑️ [UsersAPI] حذف الصورة الشخصية...");
      const response = await apiClient.delete("/users/profile/photo");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // تحديث صورة الغلاف
  updateBanner: async (formData) => {
    try {
      console.log("🖼️ [UsersAPI] رفع صورة الغلاف...");
      const response = await apiClient.post("/users/profile/banner", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      if (response.data.success && response.data.banner) {
        response.data.banner = formatImageUrl(response.data.banner);
      }
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // حذف صورة الغلاف
  deleteBanner: async () => {
    try {
      console.log("🗑️ [UsersAPI] حذف صورة الغلاف...");
      const response = await apiClient.delete("/users/profile/banner");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
  // في UsersAPI، أضف هذه الدالة

  // تحديث الملف الشخصي
  updateProfile: async (userData) => {
    try {
      console.log("✏️ [UsersAPI] تحديث الملف الشخصي...");
      const response = await apiClient.put("/users/profile", userData);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
};
// ==================== STORIES - القصص ====================
const StoriesAPI = {
  getFriendsStories: async () => {
  try {
    console.log("📱 [StoriesAPI] جلب قصص الأصدقاء...");
    const response = await apiClient.get("/stories/friends");
    
    // تنسيق الصور إذا وجدت
    if (response.data.success && response.data.stories) {
      response.data.stories = response.data.stories.map(userStories => ({
        ...userStories,
        user_photo: formatImageUrl(userStories.user_photo),
        stories: userStories.stories ? userStories.stories.map(story => {
          // ✅ تأكد من تنسيق media سواء كانت صورة أو فيديو
          const mediaUrl = formatImageUrl(story.media || story.url);
          console.log(`📸 قصة ${story.id}:`, mediaUrl);
          
          return {
            ...story,
            media: mediaUrl,
            url: mediaUrl,
            // تأكد من نوع الميديا
            media_type: story.media_type || (story.media?.includes('video') ? 'video' : 'image')
          };
        }) : []
      }));
    }
    
    return response.data;
  } catch (error) {
    console.error("❌ [StoriesAPI] خطأ في جلب القصص:", error);
    return { 
      success: false, 
      stories: [],
      message: error.response?.data?.message || error.message 
    };
  }
},

  // إنشاء قصة جديدة
  createStory: async (storyData) => {
    try {
      console.log("📸 [StoriesAPI] إنشاء قصة جديدة...");
      
      let response;
      
      // إذا كانت البيانات FormData (صورة/فيديو)
      if (storyData instanceof FormData) {
        response = await apiClient.post("/stories", storyData, {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 120000, // 2 دقيقة للفيديو
        });
      } else {
        // إذا كانت بيانات JSON (نص فقط أو روابط)
        response = await apiClient.post("/stories", storyData);
      }
      
      // تنسيق رابط الصورة إذا وجد
      if (response.data.success && response.data.story) {
        if (response.data.story.url) {
          response.data.story.url = formatImageUrl(response.data.story.url);
        }
      }
      
      return response.data;
    } catch (error) {
      console.error("❌ [StoriesAPI] خطأ في إنشاء القصة:", error);
      throw error;
    }
  },

  // جلب قصص مستخدم معين
  getUserStories: async (userId) => {
    try {
      console.log(`👤 [StoriesAPI] جلب قصص المستخدم: ${userId}`);
      const response = await apiClient.get(`/stories/user/${userId}`);
      
      if (response.data.success && response.data.stories) {
        response.data.stories = response.data.stories.map(story => ({
          ...story,
          url: formatImageUrl(story.url)
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error("❌ [StoriesAPI] خطأ في جلب قصص المستخدم:", error);
      return { success: false, stories: [] };
    }
  },

  // مشاهدة قصة (تسجيل المشاهدة)
  viewStory: async (storyId) => {
    try {
      console.log(`👁️ [StoriesAPI] تسجيل مشاهدة قصة: ${storyId}`);
      const response = await apiClient.post(`/stories/${storyId}/view`);
      return response.data;
    } catch (error) {
      console.error("❌ [StoriesAPI] خطأ في تسجيل المشاهدة:", error);
      return { success: false };
    }
  },

  // حذف قصة
  deleteStory: async (storyId) => {
    try {
      console.log(`🗑️ [StoriesAPI] حذف قصة: ${storyId}`);
      const response = await apiClient.delete(`/stories/${storyId}`);
      return response.data;
    } catch (error) {
      console.error("❌ [StoriesAPI] خطأ في حذف القصة:", error);
      throw error;
    }
  },

  // جلب المشاهدات لقصة معينة
  getStoryViews: async (storyId) => {
    try {
      console.log(`👥 [StoriesAPI] جلب مشاهدات قصة: ${storyId}`);
      const response = await apiClient.get(`/stories/${storyId}/views`);
      
      if (response.data.success && response.data.views) {
        response.data.views = response.data.views.map(view => ({
          ...view,
          user_photo: formatImageUrl(view.user_photo)
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error("❌ [StoriesAPI] خطأ في جلب المشاهدات:", error);
      return { success: false, views: [] };
    }
  },

  // التفاعل مع قصة (like, reaction)
  reactToStory: async (storyId, reactionType) => {
    try {
      console.log(`❤️ [StoriesAPI] تفاعل مع قصة: ${storyId} - ${reactionType}`);
      const response = await apiClient.post(`/stories/${storyId}/react`, {
        reactionType
      });
      return response.data;
    } catch (error) {
      console.error("❌ [StoriesAPI] خطأ في التفاعل:", error);
      return { success: false };
    }
  }
};

// ==================== POSTS - المنشورات ====================
const PostsAPI = {
  getFeed: async () => {
    try {
      console.log("📰 [PostsAPI] جلب المنشورات...");
      const response = await apiClient.get("/posts/feed");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  createPost: async (formData) => {
    try {
      console.log("📝 [PostsAPI] إنشاء منشور...");
      const response = await apiClient.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 120000, // 2 دقيقة للفيديو
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  updatePost: async (postId, data) => {
    try {
      console.log(`✏️ [PostsAPI] تحديث منشور: ${postId}`);
      const response = await apiClient.put(`/posts/${postId}`, data);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  deletePost: async (postId) => {
    try {
      console.log(`🗑️ [PostsAPI] حذف منشور: ${postId}`);
      const response = await apiClient.delete(`/posts/${postId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  toggleLike: async (postId) => {
    try {
      console.log(`❤️ [PostsAPI] تبديل إعجاب: ${postId}`);
      const response = await apiClient.post(`/posts/${postId}/like`, {});

      return {
        success: true,
        liked: response.data.liked,
        likesCount: response.data.likesCount,
      };
    } catch (error) {
      console.error("❌ [PostsAPI] خطأ في الإعجاب:", error.message);
      return {
        success: false,
        message: error.response?.data?.message || error.message,
      };
    }
  },

  addComment: async (postId, content) => {
    try {
      console.log(`💬 [PostsAPI] إضافة تعليق: ${postId}`);
      const response = await apiClient.post(`/posts/${postId}/comment`, {
        content,
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getComments: async (postId) => {
    try {
      console.log(`📋 [PostsAPI] جلب تعليقات: ${postId}`);
      const response = await apiClient.get(`/posts/${postId}/comments`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
   // ⭐ حفظ منشور
  savePost: async (postId) => {
    try {
      console.log(`⭐ [PostsAPI] حفظ منشور: ${postId}`);
      const response = await apiClient.post(`/posts/${postId}/save`);
      return response.data;
    } catch (error) {
      console.error("❌ [PostsAPI] خطأ في حفظ المنشور:", error);
      return { success: false, message: error.message };
    }
  },

  // ⭐ إلغاء حفظ منشور
  unsavePost: async (postId) => {
    try {
      console.log(`🗑️ [PostsAPI] إلغاء حفظ منشور: ${postId}`);
      const response = await apiClient.delete(`/posts/${postId}/save`);
      return response.data;
    } catch (error) {
      console.error("❌ [PostsAPI] خطأ في إلغاء الحفظ:", error);
      return { success: false, message: error.message };
    }
  },

  // ⭐ جلب المنشورات المحفوظة
  getSavedPosts: async () => {
    try {
      console.log(`📚 [PostsAPI] جلب المنشورات المحفوظة`);
      const response = await apiClient.get(`/posts/user/saved`);
      return response.data;
    } catch (error) {
      console.error("❌ [PostsAPI] خطأ في جلب المحفوظات:", error);
      return { success: false, posts: [] };
    }
  },

  // ⭐ التحقق من حفظ منشور
  checkSaved: async (postId) => {
    try {
      console.log(`🔍 [PostsAPI] التحقق من حفظ: ${postId}`);
      const response = await apiClient.get(`/posts/${postId}/saved`);
      return response.data;
    } catch (error) {
      console.error("❌ [PostsAPI] خطأ في التحقق:", error);
      return { success: false, saved: false };
    }
  },
};

// ==================== FRIENDS - الأصدقاء ====================
const FriendsAPI = {
  searchUsers: async (query) => {
    try {
      console.log(`🔍 [FriendsAPI] بحث عن: ${query}`);
      const response = await apiClient.get(
        `/friends/search/${encodeURIComponent(query)}`,
      );
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  sendFriendRequest: async (userId) => {
    try {
      console.log(`🤝 [FriendsAPI] إرسال طلب صداقة: ${userId}`);
      const response = await apiClient.post(`/friends/request/${userId}`, {});
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  acceptFriendRequest: async (userId) => {
    try {
      console.log(`✅ [FriendsAPI] قبول طلب صداقة: ${userId}`);
      const response = await apiClient.post(`/friends/accept/${userId}`, {});
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  rejectFriendRequest: async (userId) => {
    try {
      console.log(`❌ [FriendsAPI] رفض طلب صداقة: ${userId}`);
      const response = await apiClient.post(`/friends/reject/${userId}`, {});
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getFriends: async () => {
    try {
      console.log("👥 [FriendsAPI] جلب قائمة الأصدقاء...");
      const response = await apiClient.get("/friends/friends");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getFriendRequests: async () => {
    try {
      console.log("📬 [FriendsAPI] جلب طلبات الصداقة...");
      const response = await apiClient.get("/friends/requests");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getSentRequests: async () => {
    try {
      console.log("📤 [FriendsAPI] جلب الطلبات المرسلة...");
      const response = await apiClient.get("/friends/sent-requests");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  removeFriend: async (userId) => {
    try {
      console.log(`🗑️ [FriendsAPI] إزالة صديق: ${userId}`);
      const response = await apiClient.delete(`/friends/${userId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getFriendshipStatus: async (userId) => {
    try {
      console.log(`🔍 [FriendsAPI] حالة الصداقة مع: ${userId}`);
      const response = await apiClient.get(`/friends/status/${userId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
};
// ==================== MESSAGES - المحادثات المحسنة ====================
const MessagesAPI = {
  // =====================================
  // 📱 المحادثات الفردية
  // =====================================
  
  // جلب المحادثة بين مستخدمين (موجود)
  getConversation: async (otherUserId) => {
  try {
    console.log(`💬 [MessagesAPI] جلب محادثة مع: ${otherUserId}`);
    const response = await apiClient.get(`/messages/conversation/${otherUserId}`);
    
    console.log("📥 استجابة المحادثة:", response.data);
    
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في جلب المحادثة:", error);
    throw error;
  }
},

  // إرسال رسالة نصية (موجود)
  sendMessage: async (receiverId, message) => {
    try {
      console.log(`📤 [MessagesAPI] إرسال رسالة إلى: ${receiverId}`);
      const response = await apiClient.post("/messages/send", {
        receiverId,
        message,
        message_type: 'text'
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // 📸 إرسال صورة في الشات (جديد)
  sendImage: async (receiverId, formData) => {
  try {
    console.log(`📸 [MessagesAPI] إرسال صورة إلى: ${receiverId}`);
    const response = await apiClient.post(`/messages/send-image/${receiverId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60000,
    });
    
    console.log("✅ استجابة الصورة:", response.data);
    
    // التأكد من أن الرجع كامل
    if (response.data.success && response.data.message) {
      // إضافة الرابط الكامل إذا مش موجود
      if (!response.data.message.fullUrl && response.data.message.media) {
        const baseUrl = API_URL.replace("/api", "");
        response.data.message.fullUrl = `${baseUrl}${response.data.message.media}`;
      }
    }
    
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في إرسال الصورة:", error);
    throw error;
  }
},

  // 😊 إرسال إيموجي (جديد)
  sendEmoji: async (receiverId, emoji) => {
    try {
      console.log(`😊 [MessagesAPI] إرسال إيموجي إلى: ${receiverId}`);
      const response = await apiClient.post("/messages/send-emoji", {
        receiverId,
        emoji,
        message_type: 'emoji'
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // =====================================
  // 👥 المجموعات (قروبات) - جديد
  // =====================================
  
  // إنشاء مجموعة جديدة
  createGroup: async (groupData) => {
    try {
      console.log("👥 [MessagesAPI] إنشاء مجموعة جديدة:", groupData.name);
      const response = await apiClient.post("/messages/groups", groupData);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // جلب مجموعاتي
  getMyGroups: async () => {
    try {
      console.log("👥 [MessagesAPI] جلب مجموعاتي...");
      const response = await apiClient.get("/messages/groups/my");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // جلب محادثة مجموعة
  getGroupConversation: async (groupId) => {
    try {
      console.log(`👥 [MessagesAPI] جلب محادثة المجموعة: ${groupId}`);
      const response = await apiClient.get(`/messages/groups/${groupId}/conversation`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // إرسال رسالة لمجموعة
  sendGroupMessage: async (groupId, message) => {
    try {
      console.log(`📤 [MessagesAPI] إرسال رسالة للمجموعة: ${groupId}`);
      const response = await apiClient.post(`/messages/groups/${groupId}/send`, {
        message,
        message_type: 'text'
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // إرسال صورة لمجموعة
  sendGroupImage: async (groupId, formData) => {
    try {
      console.log(`📸 [MessagesAPI] إرسال صورة للمجموعة: ${groupId}`);
      const response = await apiClient.post(`/messages/groups/${groupId}/send-image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // إضافة أعضاء للمجموعة
  addGroupMembers: async (groupId, userIds) => {
    try {
      console.log(`👥 [MessagesAPI] إضافة أعضاء للمجموعة: ${groupId}`);
      const response = await apiClient.post(`/messages/groups/${groupId}/add-members`, {
        userIds
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
  deleteMessage: async (messageId) => {
  try {
    console.log(`🗑️ [MessagesAPI] حذف رسالة: ${messageId}`);
    const response = await apiClient.delete(`/messages/${messageId}`);
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في حذف الرسالة:", error);
    throw error;
  }
},
editMessage: async (messageId, newText) => {
  try {
    console.log(`✏️ [MessagesAPI] تعديل رسالة: ${messageId}`);
    const response = await apiClient.put(`/messages/${messageId}`, { newText });
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في تعديل الرسالة:", error);
    throw error;
  }
},

  // =====================================
  // 🔔 الإشعارات - جديد
  // =====================================
  
  // جلب الإشعارات
  getNotifications: async () => {
    try {
      console.log("🔔 [MessagesAPI] جلب الإشعارات...");
      const response = await apiClient.get("/messages/notifications");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // تحديث قراءة رسالة
  markAsRead: async (messageId) => {
    try {
      console.log(`👁️ [MessagesAPI] تحديث قراءة الرسالة: ${messageId}`);
      const response = await apiClient.post(`/messages/${messageId}/read`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // تحديث قراءة كل رسائل مستخدم
  markAllAsRead: async (otherUserId) => {
    try {
      console.log(`👁️ [MessagesAPI] تحديث قراءة كل رسائل: ${otherUserId}`);
      const response = await apiClient.post(`/messages/read-all/${otherUserId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // جلب المحادثات الأخيرة (موجود)
  getRecentConversations: async () => {
    try {
      console.log(`📋 [MessagesAPI] جلب المحادثات الأخيرة`);
      const response = await apiClient.get("/messages/recent");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
  sendVideo: async (receiverId, formData) => {
  try {
    console.log(`🎬 [MessagesAPI] إرسال فيديو إلى: ${receiverId}`);
    const response = await apiClient.post(`/messages/send-video/${receiverId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 180000,
    });
    console.log("✅ استجابة الفيديو:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في إرسال الفيديو:", error);
    throw error;
  }
},
// في api.js - تحديث دالة sendAudio
sendAudio: async (receiverId, formData, duration) => {
  try {
    console.log("🎵 [MessagesAPI] إرسال رسالة صوتية:", {
      receiverId,
      duration,
      formDataHas: formData.has('audio')
    });
    
    // تأكد من أن الملف الصوتي موجود
    if (!formData.has('audio')) {
      console.error("❌ لا يوجد ملف صوتي في formData");
      throw new Error("لا يوجد ملف صوتي");
    }
    
    const response = await apiClient.post(`/messages/send-audio/${receiverId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    });
    
    console.log("✅ استجابة الصوت:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في إرسال الصوت:", error);
    throw error;
  }
},
sendFile: async (receiverId, formData) => {
  try {
    console.log(`📁 [MessagesAPI] إرسال ملف إلى: ${receiverId}`);
    
    const response = await apiClient.post(`/messages/send-file/${receiverId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 600000,
      responseType: 'json',
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        console.log(`📤 رفع الملف: ${percentCompleted}%`);
      }
    });
    
    return response.data;
  } catch (error) {
    console.error("❌ [MessagesAPI] خطأ في إرسال الملف:", error);
    throw error;
  }
},
};
// ==================== COMPETITIONS - المسابقات ====================
const CompetitionsAPI = {
  // جلب كل المسابقات
  getCompetitions: async () => {
    try {
      console.log("🏆 [CompetitionsAPI] جلب المسابقات...");
      const response = await apiClient.get("/competitions");

      return {
        success: true,
        competitions: response.data.data || response.data.competitions || [],
        data: response.data,
      };
    } catch (error) {
      console.error("❌ [CompetitionsAPI] خطأ في جلب المسابقات:", error);
      return {
        success: false,
        competitions: [],
        error: error.message,
      };
    }
  },

  // جلب مسابقة معينة
  getCompetition: async (id) => {
    try {
      console.log(`🔍 [CompetitionsAPI] جلب مسابقة: ${id}`);
      const response = await apiClient.get(`/competitions/${id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // بدء مسابقة
  startCompetition: async (competitionId) => {
    try {
      console.log(`▶️ [CompetitionsAPI] بدء مسابقة: ${competitionId}`);
      const response = await apiClient.post(
        `/competitions/${competitionId}/start`,
      );
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // التحقق من إجابة
  checkAnswer: async (sessionId, questionId, answer) => {
    try {
      console.log(`✅ [CompetitionsAPI] إرسال إجابة للسؤال: ${questionId}`);
      const response = await apiClient.post(
        `/competitions/answer/${sessionId}`,
        {
          questionId,
          answer,
        },
      );

      return {
        success: true,
        isCorrect: response.data.isCorrect,
        correctAnswer: response.data.correctAnswer,
        pointsEarned: response.data.pointsEarned || 0,
        message: response.data.message,
      };
    } catch (error) {
      console.error("❌ [CompetitionsAPI] خطأ في التحقق من الإجابة:", error);
      throw error;
    }
  },

  // حفظ النتيجة
  saveResult: async (token, competitionId, score, totalQuestions) => {
    try {
      console.log(
        `💾 [CompetitionsAPI] حفظ النتيجة للمسابقة: ${competitionId}`,
      );
      const response = await apiClient.post(
        "/competitions/save-result",
        { competitionId, score, totalQuestions },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // إنهاء المسابقة
  finishCompetition: async (
    competitionId,
    score,
    totalQuestions,
    correctAnswers,
    timeTaken,
  ) => {
    try {
      console.log(`🏁 [CompetitionsAPI] إنهاء مسابقة: ${competitionId}`);
      const response = await apiClient.post(
        `/competitions/${competitionId}/finish`,
        { score, totalQuestions, correctAnswers, timeTaken },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // جلب نتائج المستخدم
  getUserResults: async () => {
    try {
      console.log(`📊 [CompetitionsAPI] جلب نتائج المستخدم...`);
      const response = await apiClient.get(`/competitions/user/results`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // لوحة المتصدرين لمسابقة محددة
  getLeaderboard: async (competitionId) => {
    try {
      console.log(
        `🏆 [CompetitionsAPI] جلب لوحة المتصدرين للمسابقة: ${competitionId}`,
      );
      const response = await apiClient.get(
        `/competitions/${competitionId}/leaderboard`,
      );
      return {
        success: true,
        data: response.data.leaderboard || response.data.data || [],
      };
    } catch (error) {
      console.error("❌ [CompetitionsAPI] خطأ في جلب المتصدرين:", error);
      return {
        success: false,
        data: [],
        error: error.message,
      };
    }
  },

  // لوحة المتصدرين العامة
  getGlobalLeaderboard: async () => {
    try {
      console.log("🌍 [CompetitionsAPI] جلب لوحة المتصدرين العامة...");
      const response = await apiClient.get("/competitions/leaderboard/global");
      return {
        success: true,
        data: response.data.leaderboard || response.data.data || [],
      };
    } catch (error) {
      console.error("❌ [CompetitionsAPI] خطأ في جلب المتصدرين العام:", error);
      return {
        success: false,
        data: [],
        error: error.message,
      };
    }
  },
  getFriendsLeaderboard: async (competitionId) => {
  try {
    console.log(`👥 [CompetitionsAPI] جلب ترتيب الأصدقاء للمسابقة: ${competitionId}`);
    const response = await apiClient.get(`/competitions/${competitionId}/friends-leaderboard`);
    return response.data;
  } catch (error) {
    console.error("❌ [CompetitionsAPI] خطأ في جلب ترتيب الأصدقاء:", error);
    throw error;
  }
},
};
// LessonsAPI
const LessonsAPI = {
  getLessons: async (filters = {}) => {
    try {
      console.log("📚 [LessonsAPI] جلب الدروس...");
      const params = new URLSearchParams(filters).toString();
      const response = await apiClient.get(`/lessons?${params}`);
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في جلب الدروس:", error);
      return { success: false, lessons: [] };
    }
  },

  getLesson: async (lessonId) => {
    try {
      console.log(`📖 [LessonsAPI] جلب درس: ${lessonId}`);
      const response = await apiClient.get(`/lessons/${lessonId}`);
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في جلب الدرس:", error);
      return { success: false, lesson: null };
    }
  },

  toggleLike: async (lessonId) => {
    try {
      console.log(`❤️ [LessonsAPI] تبديل إعجاب: ${lessonId}`);
      const response = await apiClient.post(`/lessons/${lessonId}/like`);
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في الإعجاب:", error);
      return { success: false };
    }
  },

  addComment: async (lessonId, comment) => {
    try {
      console.log(`💬 [LessonsAPI] إضافة تعليق: ${lessonId}`);
      const response = await apiClient.post(`/lessons/${lessonId}/comment`, {
        comment,
      });
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في التعليق:", error);
      return { success: false };
    }
  },

  toggleFavorite: async (lessonId) => {
    try {
      console.log(`⭐ [LessonsAPI] تبديل مفضلة: ${lessonId}`);
      const response = await apiClient.post(`/lessons/${lessonId}/favorite`);
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في المفضلة:", error);
      return { success: false };
    }
  },

  saveProgress: async (lessonId, watchedSeconds, completed = false) => {
    try {
      console.log(`📊 [LessonsAPI] حفظ تقدم: ${lessonId}`);
      const response = await apiClient.post(`/lessons/${lessonId}/progress`, {
        watchedSeconds,
        completed,
      });
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في تقدم المشاهدة:", error);
      return { success: false };
    }
  },

  getCategories: async () => {
    try {
      console.log("📂 [LessonsAPI] جلب التصنيفات...");
      const response = await apiClient.get("/lessons/categories");
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في التصنيفات:", error);
      return { success: false, categories: [] };
    }
  },

  getTeachers: async () => {
    try {
      console.log("👨‍🏫 [LessonsAPI] جلب المعلمين...");
      const response = await apiClient.get("/lessons/teachers");
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في المعلمين:", error);
      return { success: false, teachers: [] };
    }
  },

  getFavorites: async () => {
    try {
      console.log("⭐ [LessonsAPI] جلب المفضلة...");
      const response = await apiClient.get("/lessons/user/favorites");
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في المفضلة:", error);
      return { success: false, favorites: [] };
    }
  },

  getProgress: async () => {
    try {
      console.log("📊 [LessonsAPI] جلب تقدم المشاهدة...");
      const response = await apiClient.get("/lessons/user/progress");
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في تقدم المشاهدة:", error);
      return { success: false, progress: [] };
    }
  },
  getTeacherLessons: async (teacherId) => {
    try {
      console.log(`👨‍🏫 [LessonsAPI] جلب دروس المعلم: ${teacherId}`);
      const response = await apiClient.get(`/lessons/teacher/${teacherId}`);
      return response.data;
    } catch (error) {
      console.error("❌ [LessonsAPI] خطأ في جلب دروس المعلم:", error);
      return { success: false, lessons: [] };
    }
  },
};

// ==================== ADMIN - لوحة التحكم ====================
const AdminAPI = {
  getStats: async () => {
    try {
      console.log("📊 [AdminAPI] جلب إحصائيات الأدمن...");
      const response = await apiClient.get("/admin/stats");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getUsers: async (page = 1, limit = 50) => {
    try {
      console.log(`👥 [AdminAPI] جلب المستخدمين - صفحة ${page}...`);
      const response = await apiClient.get(
        `/admin/users?page=${page}&limit=${limit}`,
      );
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getPosts: async (page = 1, limit = 20) => {
    try {
      console.log(`📝 [AdminAPI] جلب المنشورات - صفحة ${page}...`);
      const response = await apiClient.get(
        `/admin/posts?page=${page}&limit=${limit}`,
      );

      if (response.data.success && response.data.posts) {
        response.data.posts = response.data.posts.map((post) => ({
          ...post,
          user_photo: formatImageUrl(post.user_photo),
          image:
            post.media && post.type === "image"
              ? formatImageUrl(post.media)
              : null,
          video:
            post.media && post.type === "video"
              ? formatImageUrl(post.media)
              : null,
        }));
      }

      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  updateUserRole: async (userId, role) => {
    try {
      console.log(`🔄 [AdminAPI] تحديث دور المستخدم: ${userId}`);
      const response = await apiClient.patch(`/admin/users/${userId}/role`, {
        role,
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  updateUserStatus: async (userId, status) => {
    try {
      console.log(`🔄 [AdminAPI] تحديث حالة المستخدم: ${userId}`);
      const response = await apiClient.patch(`/admin/users/${userId}/status`, {
        status,
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  deleteUser: async (userId) => {
    try {
      console.log(`🗑️ [AdminAPI] حذف مستخدم: ${userId}`);
      const response = await apiClient.delete(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  deletePost: async (postId) => {
    try {
      console.log(`🗑️ [AdminAPI] حذف منشور (أدمن): ${postId}`);
      const response = await apiClient.delete(`/admin/posts/${postId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
};

// ==================== التصدير النهائي ====================
const api = {
  ...AuthAPI,
  ...UsersAPI,
  ...PostsAPI,
  ...FriendsAPI,
  ...MessagesAPI,
  ...CompetitionsAPI,
  ...LessonsAPI,
  ...StoriesAPI,
  ...AdminAPI,

  // Auth
  login: AuthAPI.login,
  signup: AuthAPI.signup,
  signupWithPhoto: AuthAPI.signupWithPhoto,
  verifyOTP: AuthAPI.verifyOTP,
  resendOTP: AuthAPI.resendOTP,
  logout: AuthAPI.logout,
  forgotPassword: AuthAPI.forgotPassword,
  verifyResetOTP: AuthAPI.verifyResetOTP,
  resetPassword: AuthAPI.resetPassword,

  // Users
  getProfile: UsersAPI.getProfile,
  getUserProfile: UsersAPI.getUserProfile,
  getUserStats: UsersAPI.getUserStats,
  getUserPosts: UsersAPI.getUserPosts,
  updatePhoto: UsersAPI.updatePhoto,
  deletePhoto: UsersAPI.deletePhoto,
  updateBanner: UsersAPI.updateBanner,
  deleteBanner: UsersAPI.deleteBanner,

  // Posts
  getFeed: PostsAPI.getFeed,
  createPost: PostsAPI.createPost,
  addPost: PostsAPI.createPost,
  updatePost: PostsAPI.updatePost,
  deletePost: PostsAPI.deletePost,
  toggleLike: PostsAPI.toggleLike,
  addComment: PostsAPI.addComment,
  getComments: PostsAPI.getComments,

  // Friends
  searchUsers: FriendsAPI.searchUsers,
  sendFriendRequest: FriendsAPI.sendFriendRequest,
  acceptFriendRequest: FriendsAPI.acceptFriendRequest,
  rejectFriendRequest: FriendsAPI.rejectFriendRequest,
  getFriends: FriendsAPI.getFriends,
  getFriendRequests: FriendsAPI.getFriendRequests,
  getSentRequests: FriendsAPI.getSentRequests,
  removeFriend: FriendsAPI.removeFriend,
  getFriendshipStatus: FriendsAPI.getFriendshipStatus,

  // Competitions
  getCompetitions: CompetitionsAPI.getCompetitions,
  startCompetition: CompetitionsAPI.startCompetition,
  checkAnswer: CompetitionsAPI.checkAnswer,
  saveResult: CompetitionsAPI.saveResult,
  finishCompetition: CompetitionsAPI.finishCompetition,
  getUserResults: CompetitionsAPI.getUserResults,
  getLeaderboard: CompetitionsAPI.getLeaderboard,
  getGlobalLeaderboard: CompetitionsAPI.getGlobalLeaderboard,

  // Admin
  AdminAPI,

  // APIs objects
  AuthAPI,
  UsersAPI,
  PostsAPI,
  FriendsAPI,
  MessagesAPI,
  CompetitionsAPI,
  StoriesAPI,
  LessonsAPI,
};

export default api;
export {
  AuthAPI,
  UsersAPI,
  PostsAPI,
  FriendsAPI,
  CompetitionsAPI,
  LessonsAPI,
  MessagesAPI,
  StoriesAPI,
  AdminAPI,
};
