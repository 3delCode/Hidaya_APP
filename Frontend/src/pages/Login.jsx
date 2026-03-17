// src/pages/Login.jsx
import { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import "aos/dist/aos.css";
import "./SignUp.css";

export default function Login() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [isLoading, setIsLoading] = useState(false);
  
  const [data, setData] = useState({
    phone: "",
    password: "",
  });

  const handle = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const handleLogin = async () => {
    if (!data.phone || !data.password) {
      Swal.fire({
        icon: "warning",
        title: "❌ الحقول مطلوبة",
        text: "الرجاء إدخال رقم الهاتف وكلمة المرور",
        confirmButtonText: "حسناً",
        confirmButtonColor: "#d4af37",
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
      return;
    }

    try {
      setIsLoading(true);
      
      const result = await authLogin(data.phone, data.password);
      
      if (result.success) {
        setTimeout(() => navigate("/app"), 1500);
      }
      
    } catch (error) {
      console.error("❌ Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");
    return numbers.slice(0, 11);
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setData({ ...data, phone: formatted });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <div className="auth-page">
      <div className="islamic-pattern-auth"></div>

      <div className="auth-card">
        <p className="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h1 className="logo">هِدَايَة</h1>
        <div className="steps">تسجيل الدخول</div>
        
        <div className="form-group">
          <input
            type="tel"
            name="phone"
            placeholder="رقم الهاتف"
            onChange={handlePhoneChange}
            onKeyPress={handleKeyPress}
            value={data.phone}
            dir="ltr"
            maxLength="11"
          />
        </div>
        
        <div className="form-group">
          <input
            type="password"
            name="password"
            placeholder="كلمة المرور"
            onChange={handle}
            onKeyPress={handleKeyPress}
            value={data.password}
          />
        </div>
        
        <div className="form-options">
          <Link to="/forgot-password" className="forgot-password">
            نسيت كلمة المرور؟
          </Link>
        </div>
        
        <button
          className="btn-auth"
          onClick={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? "جاري التحميل..." : "تسجيل الدخول"}
        </button>
        
        <div className="auth-footer">
          <p>ليس لديك حساب؟</p>
          <Link to="/signup" className="auth-link">
            إنشاء حساب جديد
          </Link>
        </div>
      </div>

      <div className="auth-info">
        <div className="islamic-geo-logo">
          <div className="circle-outer"></div>
          <div className="circle-inner"></div>
          <div className="star-big"></div>
          <div className="crescent-big"></div>
          <div className="dots">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <h2>مجتمع إسلامي آمن</h2>

        <p>
          مجتمع يجمعنا على الخير
          <br />
          ويربطك بالأصدقاء والعائلة
          <br />
          في بيئة تحترم قيمك
        </p>
      </div>
    </div>
  );
}