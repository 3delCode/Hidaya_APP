// src/context/PostContext.jsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useUserStats } from "./UserStatsContext";
import api from "../services/api";
import Swal from "sweetalert2";

const PostsContext = createContext(null);

export const usePosts = () => {
  const context = useContext(PostsContext);
  if (!context) {
    throw new Error("usePosts must be used within PostsProvider");
  }
  return context;
};

export const PostsProvider = ({ children }) => {
  const { incrementPostsCount, decrementPostsCount } = useUserStats();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isFetchingRef = useRef(false);
  const initialFetchDoneRef = useRef(false);

  // جلب كل المنشورات
  const fetchPosts = useCallback(async (showLoading = true) => {
    if (isFetchingRef.current) {
      console.log("⏳ طلب جلب قيد التنفيذ، تخطي...");
      return;
    }

    try {
      isFetchingRef.current = true;
      if (showLoading) setLoading(true);

      console.log("📥 [Posts] جلب المنشورات...");

      const response = await api.getFeed();
      console.log("📦 [Posts] استجابة:", response);

      if (response && response.success) {
        setPosts(response.posts || []);
        setError(null);
        console.log(`✅ [Posts] تم جلب ${response.posts?.length || 0} منشور`);
      } else {
        setPosts([]);
        setError(response?.message || "فشل جلب المنشورات");
      }
    } catch (error) {
      console.error("❌ [Posts] خطأ في الجلب:", error.message);

      if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          setError("انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى");
        } else if (status === 404) {
          setError("خدمة المنشورات غير متوفرة حالياً");
        } else if (status >= 500) {
          setError("خطأ في السيرفر، يرجى المحاولة لاحقاً");
        } else {
          setError(error.response.data?.message || "فشل جلب المنشورات");
        }
      } else if (error.request) {
        setError("لا يمكن الاتصال بالسيرفر، تحقق من اتصالك بالإنترنت");
      } else {
        setError(error.message || "حدث خطأ غير متوقع");
      }

      setPosts([]);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  // تحميل أولي للمنشورات - مرة واحدة فقط
  useEffect(() => {
    if (!initialFetchDoneRef.current) {
      console.log("🔄 [Posts] تحميل أولي...");
      fetchPosts(true);
      initialFetchDoneRef.current = true;
    }
  }, [fetchPosts]);

  // إضافة منشور جديد
  const addPost = (newPost) => {
    console.log("➕ [Posts] إضافة منشور جديد:", newPost.id);
    setPosts((prevPosts) => [newPost, ...prevPosts]);
    incrementPostsCount();
  };

  // تحديث منشور
  const updatePost = (updatedPost) => {
    console.log("✏️ [Posts] تحديث منشور:", updatedPost.id);
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === updatedPost.id ? updatedPost : post,
      ),
    );
  };

  // حذف منشور
  const deletePost = (postId) => {
    console.log("🗑️ [Posts] حذف منشور:", postId);
    setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
    decrementPostsCount();
  };

  // إضافة تعليق
  const addComment = async (postId, content, userId) => {
    try {
      const response = await api.addComment(postId, content);

      if (response.success) {
        console.log(`💬 المستخدم ${userId} أضاف تعليقاً على المنشور ${postId}`);

        setPosts((prevPosts) =>
          prevPosts.map((post) => {
            if (post.id === postId) {
              return {
                ...post,
                comments_count: (post.comments_count || 0) + 1,
              };
            }
            return post;
          }),
        );

        return response.comment;
      }
    } catch (error) {
      console.error("❌ [Posts] خطأ في إضافة تعليق:", error.message);

      let errorMessage = "فشل إضافة التعليق";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: errorMessage,
        timer: 1500,
        showConfirmButton: false,
      });

      throw error;
    }
  };

  const value = {
    posts,
    loading,
    error,
    fetchPosts,
    addPost,
    updatePost,
    deletePost,
    addComment,
  };

  return (
    <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
  );
};