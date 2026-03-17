import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";
import Swal from "sweetalert2";
import "./Contact.css";

// ✅ ضع مفاتيحك هنا (أو استخدم متغيرات البيئة)
const EMAILJS_SERVICE_ID = "service_hidaya"; // 🔁 غيّر لـ Service ID
const EMAILJS_TEMPLATE_ID = "template_hidaya"; // 🔁 غيّر لـ Template ID
const EMAILJS_PUBLIC_KEY = "XoYrY7MrhuUY9yUUE"; // 🔁 غيّر لـ Public Key

export default function Contact() {
  const navigate = useNavigate();
  const form = useRef();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // مسح الخطأ عند الكتابة
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "❌ الاسم مطلوب";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "❌ الاسم يجب أن يكون 3 أحرف على الأقل";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "❌ البريد الإلكتروني مطلوب";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "❌ البريد الإلكتروني غير صحيح";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "❌ الموضوع مطلوب";
    } else if (formData.subject.trim().length < 5) {
      newErrors.subject = "❌ الموضوع يجب أن يكون 5 أحرف على الأقل";
    }

    if (!formData.message.trim()) {
      newErrors.message = "❌ الرسالة مطلوبة";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "❌ الرسالة يجب أن تكون 10 أحرف على الأقل";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendEmail = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ في الإدخال",
        text: "يرجى تصحيح الأخطاء في النموذج",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    setIsSending(true);

    emailjs
      .sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        form.current,
        EMAILJS_PUBLIC_KEY,
      )
      .then(() => {
        Swal.fire({
          icon: "success",
          title: "✅ تم الإرسال",
          text: "شكراً لتواصلك معنا! تم استلام رسالتك بنجاح",
          confirmButtonColor: "#d4af37",
        });
        setFormData({ name: "", email: "", subject: "", message: "" });
        setErrors({});
      })
      .catch(() => {
        Swal.fire({
          icon: "error",
          title: "❌ فشل الإرسال",
          text: "حدث خطأ في الاتصال، حاول مرة أخرى",
          confirmButtonColor: "#d4af37",
        });
      })
      .finally(() => {
        setIsSending(false);
      });
  };

  return (
    <div className="contact-page">
      <div className="contact-container">
        <div className="contact-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            🔙 رجوع
          </button>
          <h1>📞 تواصل معنا</h1>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <div className="contact-info">
              <div className="info-card">
                <span className="info-icon">📧</span>
                <h3>البريد الإلكتروني</h3>
                <p>support@hidaya.com</p>
              </div>
              <div className="info-card">
                <span className="info-icon">📱</span>
                <h3>واتساب</h3>
                <p>+201155054433</p>
              </div>
              <div className="info-card">
                <span className="info-icon">⏰</span>
                <h3>ساعات العمل</h3>
                <p>طوال أيام الأسبوع 24/7</p>
              </div>
            </div>
          </div>

          <form ref={form} className="contact-form" onSubmit={sendEmail}>
            <h2>أرسل لنا رسالة</h2>

            <div className="form-group">
              <label>
                الاسم <span className="required">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="أدخل اسمك"
                className={errors.name ? "error" : ""}
              />
              {errors.name && (
                <span className="error-message">{errors.name}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                البريد الإلكتروني <span className="required">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="أدخل بريدك الإلكتروني"
                className={errors.email ? "error" : ""}
              />
              {errors.email && (
                <span className="error-message">{errors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                الموضوع <span className="required">*</span>
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="موضوع الرسالة"
                className={errors.subject ? "error" : ""}
              />
              {errors.subject && (
                <span className="error-message">{errors.subject}</span>
              )}
            </div>

            <div className="form-group">
              <label>
                الرسالة <span className="required">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="اكتب رسالتك هنا..."
                rows="5"
                className={errors.message ? "error" : ""}
              ></textarea>
              {errors.message && (
                <span className="error-message">{errors.message}</span>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={isSending}>
              {isSending ? "جاري الإرسال..." : "إرسال الرسالة 📤"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
