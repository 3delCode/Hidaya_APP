// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";

export default function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) {
      // المستخدم غير مسجل دخوله
      setIsAuthenticated(false);
      setIsLoading(false);
      
      // عرض رسالة تحذير
      Swal.fire({
        icon: "warning",
        title: "❌ غير مصرح",
        text: "يجب تسجيل الدخول أولاً للوصول إلى هذه الصفحة",
        confirmButtonText: "تسجيل الدخول",
        confirmButtonColor: "#d4af37",
        background: "#132a23",
        color: "#fff",
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = "/login";
        }
      });
      
      return;
    }

    // التحقق من صحة التوكن
    try {
      const parsedUser = JSON.parse(user);
      if (parsedUser && token) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error("خطأ في قراءة بيانات المستخدم:", error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#081410",
        color: "#d4af37",
        fontFamily: "'Cairo', sans-serif"
      }}>
        <div style={{ textAlign: "center" }}>
          <div className="spinner" style={{
            width: "50px",
            height: "50px",
            border: "4px solid rgba(212, 175, 55, 0.2)",
            borderTop: "4px solid #d4af37",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 20px"
          }}></div>
          <p>جاري التحقق من البيانات...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// إضافة الـ keyframes للـ spinner
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);