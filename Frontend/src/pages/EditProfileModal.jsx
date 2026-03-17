// src/components/EditProfileModal.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import api from "../services/api";
import Swal from "sweetalert2";
import "./EditProfileModal.css";

export default function EditProfileModal({ isOpen, onClose, onSuccess }) {
  const { user, updateUser } = useAuth();
  const { isDarkMode } = useDarkMode();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    age: "",
    country: "",
    city: "",
  });

  // تحديث البيانات عند فتح المودال
  useEffect(() => {
    if (user && isOpen) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        bio: user.bio || "",
        age: user.age || "",
        country: user.country || "",
        city: user.city || "",
      });
      setErrors({});
    }
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    // ✅ منع تعديل البريد الإلكتروني ورقم الهاتف
    if (name === "email" || name === "phone") return;

    setFormData((prev) => ({ ...prev, [name]: value }));

    // مسح الخطأ عند التعديل
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "الاسم مطلوب";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "الاسم يجب أن يكون 3 أحرف على الأقل";
    }

    if (formData.age) {
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 5 || ageNum > 120) {
        newErrors.age = "العمر يجب أن يكون بين 5 و 120 سنة";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      Swal.fire({
        icon: "error",
        title: "خطأ في البيانات",
        text: "الرجاء تصحيح الأخطاء ثم المحاولة مرة أخرى",
        confirmButtonColor: "#d4af37",
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
      return;
    }

    try {
      setLoading(true);

      // ✅ تنظيف البيانات قبل الإرسال (بدون البريد والموبايل)
      const cleanData = {
        name: formData.name.trim(),
        bio: formData.bio?.trim() || null,
        age: formData.age ? parseInt(formData.age) : null,
        country: formData.country?.trim() || null,
        city: formData.city?.trim() || null,
      };

      const response = await api.updateProfile(cleanData);

      if (response.success) {
        // ✅ تحديث البيانات في Context (مع الحفاظ على البريد والموبايل القديمين)
        updateUser({
          ...user,
          ...cleanData,
        });

        await Swal.fire({
          icon: "success",
          title: "✅ تم التحديث",
          text: "تم تحديث الملف الشخصي بنجاح",
          timer: 1500,
          showConfirmButton: false,
          background: isDarkMode ? "#1e293b" : "#fff",
          color: isDarkMode ? "#fff" : "#000",
        });

        if (onSuccess) onSuccess(cleanData);
        onClose();
      } else {
        throw new Error(response.message || "فشل التحديث");
      }
    } catch (error) {
      console.error("❌ خطأ في تحديث الملف:", error);

      let errorMessage = error.message;
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: errorMessage || "حدث خطأ أثناء التحديث",
        confirmButtonColor: "#d4af37",
        background: isDarkMode ? "#1e293b" : "#fff",
        color: isDarkMode ? "#fff" : "#000",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className={`modal-content ${isDarkMode ? "dark-mode" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>
            <span className="header-icon">✎</span>
            تعديل الملف الشخصي
          </h2>
          <button className="modal-close" onClick={onClose} disabled={loading}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* الاسم */}
            <div className="form-group">
              <label>
                الاسم الكامل <span className="required">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="أدخل اسمك الكامل"
                className={errors.name ? "error" : ""}
                disabled={loading}
              />
              {errors.name && (
                <span className="error-message">{errors.name}</span>
              )}
            </div>

            {/* البريد الإلكتروني - مقروء فقط */}
            <div className="form-group">
              <label>
                البريد الإلكتروني
                <span className="readonly-badge">قراءة فقط</span>
              </label>
              <div className="readonly-field">
                <span className="readonly-value">
                  {formData.email ? formData.email : "—"}
                </span>
              </div>
              <p className="field-note">
                <span className="note-icon-small">🔒</span>
                لا يمكن تغيير البريد الإلكتروني
              </p>
            </div>

            {/* رقم الهاتف - مقروء فقط */}
            <div className="form-group">
              <label>
                رقم الهاتف
                <span className="readonly-badge">قراءة فقط</span>
              </label>
              <div className="readonly-field">
                <span className="readonly-value">{formData.phone || "—"}</span>
              </div>
              <p className="field-note">لا يمكن تغيير رقم الهاتف</p>
            </div>

            {/* الوصف */}
            <div className="form-group">
              <label>الوصف</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="اكتب وصفاً مختصراً عن نفسك..."
                rows="3"
                disabled={loading}
              />
            </div>

            {/* العمر */}
            <div className="form-group">
              <label>العمر</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="العمر"
                min="5"
                max="120"
                className={errors.age ? "error" : ""}
                disabled={loading}
              />
              {errors.age && (
                <span className="error-message">{errors.age}</span>
              )}
            </div>

            {/* الدولة والمدينة */}
            <div className="form-row">
              <div className="form-group">
                <label>الدولة</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  placeholder="مصر"
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label>المدينة</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="القاهرة"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-note">
              <span className="note-icon">ℹ️</span>
              <span>
                الحقول التي تحمل علامة <span className="required">*</span>{" "}
                إجبارية
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={loading}
            >
              <span className="btn-icon">✕</span>
              إلغاء
            </button>
            <button type="submit" className="btn-save" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <span className="btn-icon">✓</span>
                  حفظ التغييرات
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
