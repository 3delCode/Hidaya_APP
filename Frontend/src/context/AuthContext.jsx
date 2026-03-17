// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import Swal from "sweetalert2";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [authError, setAuthError] = useState(null);

  // ==================== دوال مساعدة لمعالجة الأخطاء ====================
  const handleError = (error, defaultMessage = "حدث خطأ غير متوقع") => {
    // ✅ handling متكامل لكل أنواع الأخطاء
    let errorMessage = defaultMessage;
    let errorDetails = {};

    if (!error) {
      console.error("❌ [Auth] خطأ: error is null or undefined");
      return { message: errorMessage, details: errorDetails };
    }

    // خطأ من axios (استجابة من السيرفر)
    if (error.response) {
      const status = error.response.status;
      const serverMessage = error.response.data?.message || error.response.data?.error || '';
      
      errorDetails = {
        status,
        data: error.response.data,
        headers: error.response.headers
      };

      if (status === 400) {
        errorMessage = serverMessage || "بيانات غير صحيحة";
      } else if (status === 401) {
        errorMessage = serverMessage || "انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى";
        // مسح البيانات لو التوكن غير صالح
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } else if (status === 403) {
        errorMessage = serverMessage || "ليس لديك صلاحية للوصول";
      } else if (status === 404) {
        errorMessage = serverMessage || "الخدمة غير متوفرة";
      } else if (status === 409) {
        errorMessage = serverMessage || "بيانات مكررة";
      } else if (status === 422) {
        errorMessage = serverMessage || "بيانات غير صالحة";
      } else if (status === 429) {
        errorMessage = "طلبات كثيرة جداً، حاول بعد قليل";
      } else if (status >= 500) {
        errorMessage = serverMessage || "خطأ في السيرفر، حاول مرة أخرى لاحقاً";
      } else {
        errorMessage = serverMessage || `خطأ في السيرفر (${status})`;
      }
    } 
    // خطأ في الاتصال (مفيش استجابة من السيرفر)
    else if (error.request) {
      errorDetails = {
        request: error.request,
        code: error.code
      };

      if (error.code === 'ECONNABORTED') {
        errorMessage = "انتهت مهلة الطلب، تأكد من اتصالك بالإنترنت";
      } else if (error.code === 'ERR_NETWORK') {
        errorMessage = "لا يمكن الاتصال بالسيرفر، تأكد من تشغيل الباك أند";
      } else {
        errorMessage = "لا يمكن الاتصال بالسيرفر، تحقق من اتصالك بالإنترنت";
      }
    } 
    // خطأ في إعداد الطلب (مثلاً tryparse JSON)
    else if (error instanceof SyntaxError) {
      errorMessage = "خطأ في معالجة البيانات";
      errorDetails = {
        syntaxError: error.message
      };
    }
    // أي خطأ تاني
    else {
      errorMessage = error.message || error || defaultMessage;
      errorDetails = {
        originalError: error
      };
    }

    console.error("❌ [Auth] تفاصيل الخطأ:", {
      message: errorMessage,
      details: errorDetails,
      originalError: error
    });

    return { message: errorMessage, details: errorDetails };
  };

  const showErrorAlert = (errorMessage) => {
    Swal.fire({
      icon: "error",
      title: "❌ خطأ",
      text: errorMessage,
      confirmButtonColor: "#d4af37",
      timer: 3000,
      timerProgressBar: true
    });
  };

  // ==================== تهيئة المصادقة ====================
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        console.log("🔄 [Auth] تهيئة المصادقة...");
        setAuthError(null);
        
        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");

        // استخدام البيانات المحفوظة فوراً
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            console.log("👤 [Auth] استخدام البيانات المحفوظة:", parsedUser.email);
          } catch (parseError) {
            // ✅ handling خطأ JSON parse
            const errorInfo = handleError(parseError, "خطأ في قراءة بيانات المستخدم");
            console.error("❌ [Auth] خطأ في قراءة JSON:", errorInfo.message);
            localStorage.removeItem("user");
          }
        }

        if (!token) {
          console.log("ℹ️ [Auth] لا يوجد توكن");
          setLoading(false);
          setInitialized(true);
          return;
        }

        // التحقق من صحة التوكن في الخلفية
        setTimeout(async () => {
          try {
            console.log("🔍 [Auth] التحقق من التوكن في الخلفية...");
            const response = await api.getProfile();
            
            if (response?.success && response?.user) {
              console.log("✅ [Auth] تم تحديث البيانات من السيرفر");
              setUser(response.user);
              localStorage.setItem("user", JSON.stringify(response.user));
              setAuthError(null);
            } else {
              // التوكن مش صالح - نمسحه
              console.log("ℹ️ [Auth] التوكن غير صالح - مسح البيانات");
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              setUser(null);
            }
          } catch (backgroundError) {
            // ✅ handling أخطاء التحقق في الخلفية
            const errorInfo = handleError(backgroundError, "السيرفر غير متاح حالياً");
            console.log("ℹ️ [Auth] " + errorInfo.message);
            
            // استخدام البيانات المحفوظة كـ fallback
            if (savedUser) {
              try {
                const parsedUser = JSON.parse(savedUser);
                setUser(parsedUser);
                console.log("👤 [Auth] استخدام البيانات المحفوظة (fallback)");
              } catch (fallbackError) {
                // ✅ handling خطأ fallback
                handleError(fallbackError, "خطأ في استخدام البيانات المحفوظة");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setUser(null);
              }
            }
          }
        }, 1000);

      } catch (initError) {
        // ✅ handling أخطاء التهيئة الرئيسية
        const errorInfo = handleError(initError, "خطأ في تهيئة التطبيق");
        console.error("❌ [Auth] خطأ في التهيئة:", errorInfo.message);
        
        // عرض رسالة للمستخدم في حالة وجود خطأ كبير
        if (!errorInfo.message.includes("السيرفر غير متاح")) {
          showErrorAlert(errorInfo.message);
        }
      } finally {
        setLoading(false);
        setInitialized(true);
        console.log("✅ [Auth] تم الانتهاء من التهيئة");
      }
    };

    initializeAuth();
  }, []);

  // ==================== تسجيل الدخول ====================
  const login = async (phone, password) => {
    try {
      console.log("🔑 [Auth] محاولة تسجيل الدخول...");
      setAuthError(null);
      
      // ✅ validation قبل الإرسال
      if (!phone || !password) {
        throw new Error("رقم الهاتف وكلمة المرور مطلوبان");
      }

      if (phone.length < 11) {
        throw new Error("رقم الهاتف يجب أن يكون 11 رقماً");
      }

      const response = await api.login(phone, password);
      
      if (!response?.success) {
        throw new Error(response?.message || "فشل تسجيل الدخول");
      }
      
      const { user: userData, token } = response;
      
      if (!userData || !token) {
        throw new Error("بيانات غير مكتملة من السيرفر");
      }
      
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
      setAuthError(null);
      
      await Swal.fire({
        icon: "success",
        title: "✅ أهلاً بك",
        text: `مرحباً ${userData.name}`,
        timer: 1500,
        showConfirmButton: false,
      });
      
      return { success: true, user: userData };
      
    } catch (error) {
      // ✅ handling متكامل لأخطاء تسجيل الدخول
      const errorInfo = handleError(error, "فشل تسجيل الدخول");
      showErrorAlert(errorInfo.message);
      return { success: false, message: errorInfo.message };
    }
  };

  // ==================== تسجيل الخروج ====================
  const logout = async (showAlert = true) => {
    try {
      console.log("🚪 [Auth] تسجيل الخروج...");
      
      // ✅ try-catch منفصل لأخطاء API logout
      try {
        await api.logout();
      } catch (logoutError) {
        const errorInfo = handleError(logoutError, "خطأ في تسجيل الخروج من السيرفر");
        console.warn("⚠️ [Auth] " + errorInfo.message);
      }
      
      if (showAlert) {
        await Swal.fire({
          icon: "success",
          title: "✅ تم تسجيل الخروج",
          text: "نتمنى لك يوماً سعيداً!",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      // ✅ handling أي أخطاء غير متوقعة
      const errorInfo = handleError(error, "خطأ في تسجيل الخروج");
      console.error("❌ [Auth] " + errorInfo.message);
      
      if (showAlert) {
        await Swal.fire({
          icon: "warning",
          title: "⚠️ تنبيه",
          text: "تم تسجيل الخروج محلياً",
          confirmButtonColor: "#d4af37",
        });
      }
    } finally {
      // ✅ دايماً نمسح البيانات حتى لو حصل خطأ
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      setAuthError(null);
    }
  };

  // ==================== تسجيل جديد ====================
  const signup = async (formData) => {
    try {
      console.log("📝 [Auth] بدء عملية التسجيل...");
      setAuthError(null);
      
      // ✅ validation قبل الإرسال
      if (!formData) {
        throw new Error("بيانات التسجيل مطلوبة");
      }

      let response;
      if (formData instanceof FormData) {
        // ✅ التحقق من وجود ملف الصورة لو موجود
        if (formData.has('photo')) {
          const photo = formData.get('photo');
          if (photo && photo.size > 5 * 1024 * 1024) {
            throw new Error("حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)");
          }
        }
        response = await api.signupWithPhoto(formData);
      } else {
        response = await api.signup(formData);
      }
      
      if (!response?.success) {
        throw new Error(response?.message || "فشل إنشاء الحساب");
      }
      
      console.log("✅ [Auth] تم إنشاء الحساب بنجاح");
      
      if (response.requires_verification) {
        return {
          success: true,
          requiresOTP: true,
          phone: response.phone,
          message: response.message,
        };
      }
      
      return {
        success: true,
        requiresOTP: false,
        message: response.message,
      };
      
    } catch (error) {
      // ✅ handling متكامل لأخطاء التسجيل
      const errorInfo = handleError(error, "فشل إنشاء الحساب");
      console.error("❌ [Auth] خطأ في التسجيل:", errorInfo.message);
      
      return {
        success: false,
        message: errorInfo.message,
      };
    }
  };

  // ==================== التحقق من OTP ====================
  const verifyOTP = async (phone, otp) => {
    try {
      console.log("🔢 [Auth] التحقق من OTP...");
      setAuthError(null);
      
      // ✅ validation
      if (!phone || !otp) {
        throw new Error("رقم الهاتف ورمز التحقق مطلوبان");
      }

      if (!/^\d{4}$/.test(otp)) {
        throw new Error("رمز التحقق يجب أن يكون 4 أرقام");
      }

      const response = await api.verifyOTP(phone, otp);
      
      if (!response?.success) {
        throw new Error(response?.message || "رمز التحقق غير صحيح");
      }
      
      const { token, user: userData } = response;
      
      if (!token || !userData) {
        throw new Error("بيانات غير مكتملة من السيرفر");
      }
      
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));
      setUser(userData);
      setAuthError(null);
      
      console.log("✅ [Auth] تم تفعيل الحساب بنجاح:", userData.email);
      
      await Swal.fire({
        icon: "success",
        title: "✅ تم التفعيل",
        text: "تم تفعيل حسابك بنجاح",
        timer: 1500,
        showConfirmButton: false,
      });
      
      return {
        success: true,
        user: userData,
        token,
      };
      
    } catch (error) {
      // ✅ handling متكامل لأخطاء OTP
      const errorInfo = handleError(error, "فشل التحقق من الرمز");
      console.error("❌ [Auth] خطأ في التحقق:", errorInfo.message);
      
      return {
        success: false,
        message: errorInfo.message,
      };
    }
  };

  // ==================== إعادة إرسال OTP ====================
  const resendOTP = async (phone) => {
    try {
      console.log("🔄 [Auth] إعادة إرسال OTP...");
      setAuthError(null);
      
      if (!phone) {
        throw new Error("رقم الهاتف مطلوب");
      }

      const response = await api.resendOTP(phone);
      
      if (!response?.success) {
        throw new Error(response?.message || "فشل إعادة إرسال الرمز");
      }
      
      return {
        success: true,
        message: response.message || "تم إرسال رمز التحقق مرة أخرى",
      };
      
    } catch (error) {
      // ✅ handling متكامل لأخطاء إعادة الإرسال
      const errorInfo = handleError(error, "فشل إعادة إرسال الرمز");
      console.error("❌ [Auth] خطأ في إعادة الإرسال:", errorInfo.message);
      
      return {
        success: false,
        message: errorInfo.message,
      };
    }
  };

  // ==================== تحديث صورة المستخدم ====================
  const updateUserPhoto = (photoUrl) => {
    try {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, photo: photoUrl };
        localStorage.setItem("user", JSON.stringify(updated));
        console.log("🖼️ [Auth] تم تحديث الصورة الشخصية");
        return updated;
      });
    } catch (error) {
      const errorInfo = handleError(error, "فشل تحديث الصورة");
      console.error("❌ [Auth] خطأ في تحديث الصورة:", errorInfo.message);
    }
  };

  // ==================== تحديث صورة الغلاف ====================
  const updateUserBanner = (bannerUrl) => {
    try {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, banner: bannerUrl };
        localStorage.setItem("user", JSON.stringify(updated));
        console.log("🎨 [Auth] تم تحديث صورة الغلاف");
        return updated;
      });
    } catch (error) {
      const errorInfo = handleError(error, "فشل تحديث الغلاف");
      console.error("❌ [Auth] خطأ في تحديث الغلاف:", errorInfo.message);
    }
  };

  // ==================== تحديث بيانات المستخدم ====================
  const updateUser = (userData) => {
    try {
      setUser((prev) => {
        const updated = { ...prev, ...userData };
        localStorage.setItem("user", JSON.stringify(updated));
        console.log("📝 [Auth] تم تحديث بيانات المستخدم");
        return updated;
      });
    } catch (error) {
      const errorInfo = handleError(error, "فشل تحديث البيانات");
      console.error("❌ [Auth] خطأ في تحديث البيانات:", errorInfo.message);
    }
  };

  const value = {
    user,
    loading,
    initialized,
    authError,
    login,
    logout,
    signup,
    verifyOTP,
    resendOTP,
    updateUserPhoto,
    updateUserBanner,
    updateUser,
    isAuthenticated: !!user,
  };

  // ==================== شاشة التحميل ====================
  if (loading && !initialized) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f5f5f5",
        direction: "rtl",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "60px",
            height: "60px",
            border: "6px solid #e0e0e0",
            borderTop: "6px solid #d4af37",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 20px",
          }}></div>
          <p style={{ color: "#666", fontSize: "18px", fontWeight: "500" }}>
            جاري تحميل التطبيق...
          </p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};