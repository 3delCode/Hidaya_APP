// src/pages/ForgotPassword.jsx
import { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate, Link } from "react-router-dom";
import { useDarkMode } from "../context/DarkModeContext";
import api from "../services/api";
import "./SignUp.css";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { isDarkMode } = useDarkMode();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [data, setData] = useState({
    phone: "",
    otp: ["", "", "", ""], // 4 أرقام فقط
    newPassword: "",
    confirmPassword: "",
  });

  const [resetToken, setResetToken] = useState("");

  // دالة للحصول على قيمة OTP كاملة
  const getOtpValue = () => {
    return data.otp.join("");
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setData({ ...data, phone: value });
    if (errors.phone) setErrors({ ...errors, phone: null });
  };

  const handleOtpChange = (index, value) => {
    // السماح فقط بالأرقام
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...data.otp];
    newOtp[index] = value.slice(0, 1);
    setData({ ...data, otp: newOtp });

    // Auto focus next input
    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }

    if (errors.otp) setErrors({ ...errors, otp: null });
  };

  const handleOtpKeyDown = (index, e) => {
    // الانتقال للخلف عند Backspace
    if (e.key === "Backspace" && !data.otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const numbers = pastedData.replace(/\D/g, "").slice(0, 4);

    if (numbers) {
      const newOtp = [...data.otp];
      for (let i = 0; i < numbers.length; i++) {
        if (i < 4) newOtp[i] = numbers[i];
      }
      setData({ ...data, otp: newOtp });

      // Focus on the next empty input
      if (numbers.length < 4) {
        document.getElementById(`otp-${numbers.length}`)?.focus();
      } else {
        document.getElementById("otp-3")?.blur();
      }
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const validatePhone = () => {
    if (!data.phone) {
      setErrors({ phone: "رقم الهاتف مطلوب" });
      return false;
    }
    if (data.phone.length !== 11) {
      setErrors({ phone: "رقم الهاتف يجب أن يكون 11 رقماً" });
      return false;
    }
    return true;
  };

  const validateOtp = () => {
    const otpValue = getOtpValue();
    if (otpValue.length !== 4) {
      setErrors({ otp: "رمز التحقق يجب أن يكون 4 أرقام" });
      return false;
    }
    if (!/^\d{4}$/.test(otpValue)) {
      setErrors({ otp: "رمز التحقق يجب أن يحتوي على أرقام فقط" });
      return false;
    }
    return true;
  };

  const validatePasswords = () => {
    if (!data.newPassword) {
      setErrors({ newPassword: "كلمة المرور الجديدة مطلوبة" });
      return false;
    }
    if (!data.confirmPassword) {
      setErrors({ confirmPassword: "تأكيد كلمة المرور مطلوب" });
      return false;
    }
    if (data.newPassword !== data.confirmPassword) {
      setErrors({ confirmPassword: "كلمة المرور غير متطابقة" });
      return false;
    }
    if (data.newPassword.length < 6) {
      setErrors({ newPassword: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
      return false;
    }
    return true;
  };

  // الخطوة 1: إرسال رقم الهاتف
  const handleSendOTP = async () => {
    if (!validatePhone()) return;

    try {
      setIsLoading(true);
      const result = await api.forgotPassword(data.phone);

      if (result.success) {
        Swal.fire({
          icon: "success",
          title: "✅ تم الإرسال",
          text: "تم إرسال رمز التحقق إلى هاتفك",
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#1e293b" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });

        setStep(2);
      } else {
        throw new Error(result.message || "فشل إرسال رمز التحقق");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      setErrors({ phone: error.message || "فشل إرسال رمز التحقق" });
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "فشل إرسال رمز التحقق",
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // الخطوة 2: التحقق من OTP
  const handleVerifyOTP = async () => {
    if (!validateOtp()) return;

    const otpValue = getOtpValue();

    try {
      setIsLoading(true);
      const result = await api.verifyResetOTP(data.phone, otpValue);

      if (result?.success) {
        setResetToken(result.resetToken);
        setStep(3);

        Swal.fire({
          icon: "success",
          title: "✅ تم التحقق",
          text: "الرجاء إدخال كلمة المرور الجديدة",
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#1e293b" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });
      } else {
        throw new Error(result?.message || "رمز التحقق غير صحيح");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      setErrors({ otp: error.message || "رمز التحقق غير صحيح" });
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "رمز التحقق غير صحيح",
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // الخطوة 3: تغيير كلمة المرور
  const handleResetPassword = async () => {
    if (!validatePasswords()) return;

    try {
      setIsLoading(true);

      if (!resetToken) {
        throw new Error("انتهت صلاحية الجلسة، يرجى البدء من جديد");
      }

      const result = await api.resetPassword(resetToken, data.newPassword, data.confirmPassword);

      if (result?.success) {
        Swal.fire({
          icon: "success",
          title: "✅ تم تغيير كلمة المرور",
          text: "تم تغيير كلمة المرور بنجاح",
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#1e293b" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });

        setTimeout(() => navigate("/login"), 1500);
      } else {
        throw new Error(result?.message || "فشل تغيير كلمة المرور");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      setErrors({ newPassword: error.message || "فشل تغيير كلمة المرور" });
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message || "فشل تغيير كلمة المرور",
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // إعادة إرسال OTP
  const handleResendOTP = async () => {
    try {
      setIsLoading(true);
      const result = await api.forgotPassword(data.phone);

      if (result?.success) {
        setData({ ...data, otp: ["", "", "", ""] });
        Swal.fire({
          icon: "success",
          title: "✅ تم الإرسال",
          text: "تم إرسال رمز جديد",
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#1e293b" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });
      }
    } catch (error) {
      console.error("❌ Error:", error);
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: error.message,
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // العودة للخلف
  const goBack = () => {
    if (step > 1) {
      setStep(step - 1);
      setErrors({});
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="auth-page">
      <div className="islamic-pattern-auth"></div>

      <div className="auth-card forgot-password-card">
        <p className="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h1 className="logo">هِدَايَة</h1>

        <div className="steps">الخطوة {step} من 3</div>

        {/* الخطوة 1: إدخال رقم الهاتف */}
        {step === 1 && (
          <>
            <div className="form-group">
              <input
                type="tel"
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
              onClick={handleSendOTP}
              disabled={isLoading || data.phone.length !== 11}
            >
              {isLoading ? (
                <>
                  <span className="spinner-small"></span>
                  جاري الإرسال...
                </>
              ) : (
                "إرسال رمز التحقق"
              )}
            </button>
          </>
        )}

        {/* الخطوة 2: إدخال OTP (4 أرقام) */}
        {step === 2 && (
          <>
            <p className="otp-text">
              تم إرسال رمز التحقق إلى {data.phone}
            </p>

            {/* OTP 4 أرقام */}
            <div className="otp-container">
              {[0, 1, 2, 3].map((index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  maxLength="1"
                  value={data.otp[index] || ''}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  onPaste={handleOtpPaste}
                  className={`otp-input ${errors.otp ? "error" : ""}`}
                  disabled={isLoading}
                  autoComplete="off"
                />
              ))}
            </div>

            {errors.otp && (
              <span className="error-message otp-error">{errors.otp}</span>
            )}

            {/* أزرار OTP */}
            <div className="otp-actions">
              <button
                className="btn-auth"
                onClick={handleVerifyOTP}
                disabled={isLoading || getOtpValue().length !== 4}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-small"></span>
                    جاري التحقق...
                  </>
                ) : (
                  "تحقق"
                )}
              </button>

              <button
                className="btn-outline"
                onClick={handleResendOTP}
                disabled={isLoading}
              >
                <span className="btn-icon">🔄</span>
                إعادة إرسال الرمز
              </button>

              <button
                className="btn-link"
                onClick={goBack}
                disabled={isLoading}
              >
                <span className="btn-icon">←</span>
                العودة
              </button>
            </div>
          </>
        )}

        {/* الخطوة 3: تغيير كلمة المرور */}
        {step === 3 && (
          <>
            <div className="form-group">
              <input
                type="password"
                name="newPassword"
                placeholder="كلمة المرور الجديدة"
                onChange={handlePasswordChange}
                value={data.newPassword}
                className={errors.newPassword ? "error-input" : ""}
              />
              {errors.newPassword && <span className="error-message">{errors.newPassword}</span>}
            </div>

            <div className="form-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="تأكيد كلمة المرور"
                onChange={handlePasswordChange}
                value={data.confirmPassword}
                className={errors.confirmPassword ? "error-input" : ""}
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>

            <button
              className="btn-auth"
              onClick={handleResetPassword}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner-small"></span>
                  جاري التغيير...
                </>
              ) : (
                "تغيير كلمة المرور"
              )}
            </button>

            <button
              className="btn-link"
              onClick={goBack}
              disabled={isLoading}
            >
              <span className="btn-icon">←</span>
              العودة
            </button>
          </>
        )}

        <div className="auth-footer">
          <p>تذكرت كلمة المرور؟</p>
          <Link to="/login" className="auth-link">
            تسجيل الدخول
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