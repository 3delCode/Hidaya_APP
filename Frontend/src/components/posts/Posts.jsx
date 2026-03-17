// في src/components/posts/Posts.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Swal from "sweetalert2";
import "./Posts.css";

export default function Posts() {
  const navigate = useNavigate();
  const [postContent, setPostContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // ✅ دالة إضافة منشور جديد
  const handleAddPost = async () => {
    if (!postContent.trim()) {
      Swal.fire({
        icon: "warning",
        title: "❌ المنشور فارغ",
        text: "الرجاء كتابة محتوى المنشور",
        confirmButtonText: "حسناً",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    try {
      setIsLoading(true);
      
      const postData = {
        content: postContent,
        // أضف أي بيانات تانية محتاجها زي الصور
      };

      const response = await api.addPost(postData);

      if (response.success) {
        // ✅ الحل السحري - تسجيل أن فيه منشور جديد
        localStorage.setItem('postAdded', Date.now().toString());

        await Swal.fire({
          icon: 'success',
          title: '✅ تم النشر',
          text: 'تم إضافة المنشور بنجاح',
          timer: 1500,
          showConfirmButton: false,
          background: '#132a23',
          color: '#fff',
        });

        // تنظيف الحقل
        setPostContent("");
        
        // الرجوع للبروفايل (لو عايز)
        navigate('/profile');
      }
    } catch (error) {
      console.error("❌ خطأ في إضافة المنشور:", error);
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.response?.data?.message || "حدث خطأ في إضافة المنشور",
        confirmButtonText: "حسناً",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="posts-container">
      <h2>إضافة منشور جديد</h2>
      
      <textarea
        className="post-input"
        placeholder="ماذا تريد أن تشارك؟"
        value={postContent}
        onChange={(e) => setPostContent(e.target.value)}
        rows="5"
      />

      <button 
        className="btn-post" 
        onClick={handleAddPost}
        disabled={isLoading}
      >
        {isLoading ? "جاري النشر..." : "نشر"}
      </button>
    </div>
  );
}