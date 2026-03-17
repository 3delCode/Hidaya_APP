// src/pages/SignUp.jsx
import { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import "aos/dist/aos.css";
import "./SignUp.css";

export default function SignUp() {
  const navigate = useNavigate();
  const { signup, verifyOTP, resendOTP } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  // ✅ هنستخدم الـ errors دي فعلاً
  const [errors, setErrors] = useState({});

  const [data, setData] = useState({
    name: "",
    email: "",
    age: "",
    birth: "",
    phone: "",
    password: "",
    confirmPassword: "",
    photo: null,
    otp: "",
  });

  // ==================== معالجة التغيير في الحقول ====================
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    // ✅ لما المستخدم يعدل في حقل، نشيل الخطأ بتاعه
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
    
    if (files) {
      setData({ ...data, [name]: files[0] });
      // ✅ تحقق سريع من الصورة
      if (files[0] && files[0].size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, photo: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)" }));
      } else if (files[0] && !files[0].type.startsWith("image/")) {
        setErrors(prev => ({ ...prev, photo: "الرجاء اختيار صورة فقط" }));
      }
    } else {
      setData({ ...data, [name]: value });
    }
  };

  // ==================== دوال التحقق (Validation) ====================
  
  // التحقق من الخطوة 1: المعلومات الشخصية
  const validateStep1 = () => {
    const newErrors = {};
    let isValid = true;

    // التحقق من الاسم
    if (!data.name.trim()) {
      newErrors.name = "الاسم مطلوب";
      isValid = false;
    } else if (data.name.trim().length < 3) {
      newErrors.name = "الاسم يجب أن يكون 3 أحرف على الأقل";
      isValid = false;
    }

    // التحقق من البريد الإلكتروني
    if (!data.email.trim()) {
      newErrors.email = "البريد الإلكتروني مطلوب";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      newErrors.email = "البريد الإلكتروني غير صحيح";
      isValid = false;
    }

    // التحقق من العمر
    if (!data.age) {
      newErrors.age = "العمر مطلوب";
      isValid = false;
    } else if (data.age < 5 || data.age > 120) {
      newErrors.age = "العمر يجب أن يكون بين 5 و 120 سنة";
      isValid = false;
    }

    // التحقق من تاريخ الميلاد
    if (!data.birth) {
      newErrors.birth = "تاريخ الميلاد مطلوب";
      isValid = false;
    } else {
      const birthDate = new Date(data.birth);
      const today = new Date();
      
      if (birthDate > today) {
        newErrors.birth = "تاريخ الميلاد لا يمكن أن يكون في المستقبل";
        isValid = false;
      }
      
      // التحقق من تطابق العمر مع تاريخ الميلاد
      if (data.age && !isNaN(birthDate.getTime())) {
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          calculatedAge--;
        }
        
        if (Math.abs(calculatedAge - parseInt(data.age)) > 1) {
          newErrors.age = "العمر لا يتوافق مع تاريخ الميلاد";
          isValid = false;
        }
      }
    }

    setErrors(newErrors);
    
    // ✅ عرض أول خطأ في SweetAlert (اختياري)
    if (!isValid) {
      const firstError = Object.values(newErrors)[0];
      Swal.fire({
        icon: "error",
        title: "❌ خطأ في البيانات",
        text: firstError,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    }

    return isValid;
  };

  // التحقق من الخطوة 2: الصورة الشخصية
  const validateStep2 = () => {
    const newErrors = {};
    let isValid = true;

    if (data.photo) {
      if (data.photo.size > 5 * 1024 * 1024) {
        newErrors.photo = "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)";
        isValid = false;
      }
      if (!data.photo.type.startsWith("image/")) {
        newErrors.photo = "الرجاء اختيار صورة فقط";
        isValid = false;
      }
    }

    setErrors(newErrors);
    
    if (!isValid) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ في الصورة",
        text: newErrors.photo,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    }

    return isValid;
  };

  // التحقق من الخطوة 3: رقم الهاتف
  const validateStep3 = () => {
    const newErrors = {};
    let isValid = true;

    if (!data.phone) {
      newErrors.phone = "رقم الهاتف مطلوب";
      isValid = false;
    } else {
      const cleanPhone = data.phone.replace(/\s+/g, "").replace(/-/g, "");
      
      if (!/^\d{11}$/.test(cleanPhone)) {
        newErrors.phone = "رقم الهاتف يجب أن يكون 11 رقماً";
        isValid = false;
      } else if (!/^01/.test(cleanPhone)) {
        newErrors.phone = "رقم الهاتف يجب أن يبدأ بـ 01";
        isValid = false;
      }
    }

    setErrors(newErrors);
    
    if (!isValid) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ في رقم الهاتف",
        text: newErrors.phone,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    }

    return isValid;
  };

  // التحقق من الخطوة 4: كلمة المرور
  const validateStep4 = () => {
    const newErrors = {};
    let isValid = true;

    if (!data.password) {
      newErrors.password = "كلمة المرور مطلوبة";
      isValid = false;
    } else if (data.password.length < 6) {
      newErrors.password = "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
      isValid = false;
    }

    if (!data.confirmPassword) {
      newErrors.confirmPassword = "تأكيد كلمة المرور مطلوب";
      isValid = false;
    } else if (data.password !== data.confirmPassword) {
      newErrors.confirmPassword = "كلمة المرور غير متطابقة";
      isValid = false;
    }

    setErrors(newErrors);
    
    if (!isValid) {
      const firstError = newErrors.password || newErrors.confirmPassword;
      Swal.fire({
        icon: "error",
        title: "❌ خطأ في كلمة المرور",
        text: firstError,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    }

    return isValid;
  };

  // التحقق من الخطوة 5: OTP
  const validateStep5 = () => {
    const newErrors = {};
    let isValid = true;

    if (!data.otp) {
      newErrors.otp = "رمز التحقق مطلوب";
      isValid = false;
    } else if (!/^\d{4}$/.test(data.otp)) {
      newErrors.otp = "رمز التحقق يجب أن يكون 4 أرقام";
      isValid = false;
    }

    setErrors(newErrors);
    
    if (!isValid) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ في رمز التحقق",
        text: newErrors.otp,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    }

    return isValid;
  };

  // ==================== التنقل بين الخطوات ====================
  const goToNextStep = (nextStep) => {
    if (nextStep === 2) {
      if (validateStep1()) setStep(2);
    } else if (nextStep === 3) {
      if (validateStep2()) setStep(3);
    } else if (nextStep === 4) {
      if (validateStep3()) setStep(4);
    } else if (nextStep === 5) {
      if (validateStep4()) handleSignup();
    } else {
      setStep(nextStep);
      setErrors({}); // ✅ reset errors عند تغيير الخطوة يدوياً
    }
  };

  // ==================== إنشاء الحساب ====================
  const handleSignup = async () => {
    try {
      setIsLoading(true);

      const formData = new FormData();
      formData.append("name", data.name.trim());
      formData.append("email", data.email.trim());
      formData.append("phone", data.phone.trim());
      formData.append("password", data.password);
      formData.append("age", data.age);
      formData.append("birthdate", data.birth);
      
      if (data.photo) {
        formData.append("photo", data.photo);
      }

      const result = await signup(formData);
      
      if (result.success && result.requiresOTP) {
        localStorage.setItem("signupPhone", data.phone);
        setStep(5);
        setErrors({});
        
        Swal.fire({
          icon: "success",
          title: "✅ تم إنشاء الحساب",
          text: "تم إرسال رمز التحقق إلى رقم هاتفك",
          timer: 2000,
          showConfirmButton: false,
          background: isDarkMode ? "#2c3e50" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });
      } else {
        throw new Error(result.message || "فشل إنشاء الحساب");
      }
    } catch (error) {
      console.error("❌ Signup error:", error);
      
      // ✅ عرض خطأ من السيرفر
      setErrors({ form: error.message });
      
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "حدث خطأ في إنشاء الحساب",
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== إعادة إرسال OTP ====================
  const handleResendOTP = async () => {
    const phone = data.phone || localStorage.getItem("signupPhone");

    if (!phone) {
      setErrors({ phone: "رقم الهاتف مطلوب" });
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: "رقم الهاتف مطلوب",
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
      return;
    }

    try {
      setIsLoading(true);
      const result = await resendOTP(phone);

      Swal.fire({
        icon: "success",
        title: "📩 تم الإرسال",
        text: result.message || "تم إرسال رمز تحقق جديد",
        timer: 1500,
        showConfirmButton: false,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } catch (error) {
      setErrors({ otp: error.message });
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message,
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== التحقق من OTP ====================
  const handleVerifyOTP = async () => {
    if (!validateStep5()) return;

    const phone = data.phone || localStorage.getItem("signupPhone");

    try {
      setIsLoading(true);
      const result = await verifyOTP(phone, data.otp);

      if (result.success) {
        localStorage.removeItem("signupPhone");
        setErrors({});

        Swal.fire({
          icon: "success",
          title: "✅ تم التفعيل",
          text: `مرحباً ${result.user.name}`,
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#2c3e50" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });

        setTimeout(() => navigate("/app"), 1500);
      }
    } catch (error) {
      console.error("❌ Verify error:", error);
      setErrors({ otp: error.message || "رمز التحقق غير صحيح" });
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "رمز التحقق غير صحيح",
        background: isDarkMode ? "#2c3e50" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== تنسيق رقم الهاتف ====================
  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, "");
    return numbers.slice(0, 11);
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setData({ ...data, phone: formatted });
    if (errors.phone) {
      setErrors(prev => ({ ...prev, phone: null }));
    }
  };

  return (
    <div className="auth-page">
      <div className="islamic-pattern-auth"></div>

      <div className="auth-card signup-card">
        <p className="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h1 className="logo">هِدَايَة</h1>
        <div className="steps">الخطوة {step} من 5</div>

        {/* STEP 1 - المعلومات الشخصية */}
        {step === 1 && (
          <>
            <div className="form-group">
              <input
                name="name"
                placeholder="الاسم الكامل"
                onChange={handleChange}
                value={data.name}
                className={errors.name ? "error-input" : ""}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <input
                name="email"
                placeholder="البريد الإلكتروني"
                onChange={handleChange}
                value={data.email}
                className={errors.email ? "error-input" : ""}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <input
                  name="age"
                  placeholder="العمر"
                  onChange={handleChange}
                  value={data.age}
                  type="number"
                  className={errors.age ? "error-input" : ""}
                />
                {errors.age && <span className="error-message">{errors.age}</span>}
              </div>

              <div className="form-group">
                <input
                  type="date"
                  name="birth"
                  placeholder="تاريخ الميلاد"
                  onChange={handleChange}
                  value={data.birth}
                  className={errors.birth ? "error-input" : ""}
                />
                {errors.birth && <span className="error-message">{errors.birth}</span>}
              </div>
            </div>

            <button
              className="btn-auth"
              onClick={() => goToNextStep(2)}
              disabled={isLoading}
            >
              {isLoading ? "جاري التحميل..." : "التالي"}
            </button>

            <div className="auth-footer">
              <p>لديك حساب بالفعل؟</p>
              <Link to="/login" className="auth-link">
                تسجيل الدخول
              </Link>
            </div>
          </>
        )}

        {/* STEP 2 - الصورة الشخصية */}
        {step === 2 && (
          <>
            <div>
              <label className={`upload-box ${errors.photo ? "error" : ""}`}>
                {data.photo ? (
                  <img src={URL.createObjectURL(data.photo)} alt="preview" />
                ) : (
                  "📸 اضغط لرفع صورة"
                )}
                <input
                  type="file"
                  accept="image/*"
                  name="photo"
                  onChange={handleChange}
                  hidden
                />
              </label>
              {errors.photo && <span className="error-message">{errors.photo}</span>}
              <p className="photo-hint">الصورة اختيارية</p>
            </div>

            <button
              className="btn-auth"
              onClick={() => goToNextStep(3)}
              disabled={isLoading}
            >
              {isLoading ? "جاري التحميل..." : "التالي"}
            </button>

            <button
              className="back-btn"
              onClick={() => setStep(1)}
              disabled={isLoading}
            >
              العودة للخلف
            </button>
          </>
        )}

        {/* STEP 3 - رقم الهاتف */}
        {step === 3 && (
          <>
            <div className="form-group">
              <input
                name="phone"
                placeholder="رقم الهاتف"
                onChange={handlePhoneChange}
                value={data.phone}
                dir="ltr"
                maxLength="11"
                className={errors.phone ? "error-input" : ""}
              />
              {errors.phone && <span className="error-message">{errors.phone}</span>}
            </div>

            <button
              className="btn-auth"
              onClick={() => goToNextStep(4)}
              disabled={isLoading}
            >
              {isLoading ? "جاري التحميل..." : "التالي"}
            </button>

            <button
              className="back-btn"
              onClick={() => setStep(2)}
              disabled={isLoading}
            >
              العودة للخلف
            </button>
          </>
        )}

        {/* STEP 4 - كلمة المرور */}
        {step === 4 && (
          <>
            <div className="form-group">
              <input
                type="password"
                name="password"
                placeholder="كلمة المرور"
                onChange={handleChange}
                value={data.password}
                className={errors.password ? "error-input" : ""}
              />
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="تأكيد كلمة المرور"
                onChange={handleChange}
                value={data.confirmPassword}
                className={errors.confirmPassword ? "error-input" : ""}
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>

            <p className="password-hint">
              يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل
            </p>

            <button
              className="btn-auth"
              onClick={() => goToNextStep(5)}
              disabled={isLoading}
            >
              {isLoading ? "جاري التحميل..." : "إنشاء حساب"}
            </button>

            <button
              className="back-btn"
              onClick={() => setStep(3)}
              disabled={isLoading}
            >
              العودة للخلف
            </button>
          </>
        )}

        {/* STEP 5 - رمز التحقق */}
        {step === 5 && (
          <>
            <p className="otp-text">
              تم إرسال رمز التحقق إلى{" "}
              {data.phone || localStorage.getItem("signupPhone")}
            </p>

            <div className="form-group">
              <input
                type="text"
                name="otp"
                placeholder="رمز التحقق (4 أرقام)"
                onChange={handleChange}
                value={data.otp}
                maxLength="4"
                dir="ltr"
                className={errors.otp ? "error-input" : ""}
              />
              {errors.otp && <span className="error-message">{errors.otp}</span>}
            </div>

            <button
              className="btn-auth"
              onClick={handleVerifyOTP}
              disabled={isLoading}
            >
              {isLoading ? "جاري التحميل..." : "تأكيد"}
            </button>

            <button
              className="back-btn"
              onClick={handleResendOTP}
              disabled={isLoading}
            >
              إعادة إرسال الرمز
            </button>

            <button
              className="back-btn"
              onClick={() => setStep(4)}
              disabled={isLoading}
            >
              العودة للخلف
            </button>
          </>
        )}

        {/* عرض خطأ عام من السيرفر لو حصل */}
        {errors.form && (
          <div className="error-banner">
            {errors.form}
          </div>
        )}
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