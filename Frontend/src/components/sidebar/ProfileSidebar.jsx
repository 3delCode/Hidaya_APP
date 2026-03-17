// // // import { useState } from "react";
// // // import { useNavigate } from "react-router-dom";
// // // import { useAuth } from "../../context/AuthContext";
// // // import api from "../../services/api";
// // // import DailyTasbeeh from "./DailyTasbeeh";
// // // import Swal from "sweetalert2";
// // // import "./ProfileSidebar.css";

// // // export default function ProfileSidebar() {
// // //   const navigate = useNavigate();
// // //   const { user, updateUser } = useAuth(); // ✅ استخدم updateUser
// // //   const [uploadingPhoto, setUploadingPhoto] = useState(false);
// // //   const [uploadingBanner, setUploadingBanner] = useState(false);
// // //   const [imageError, setImageError] = useState(false);
// // //   const [bannerError, setBannerError] = useState(false);

// // //   const morningAzkar = [
// // //     "أستغفر الله العظيم وأتوب إليه",
// // //     "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم",
// // //     "اللهم إني أسألك العفو والعافية في ديني ودنيايا",
// // //   ];

// // //   const eveningAzkar = [
// // //     "أستغفر الله العظيم وأتوب إليه",
// // //     "يا حي يا قيوم برحمتك أستغيث",
// // //     "اللهم بك أصبحنا وبك أمسينا",
// // //   ];

// // //   const handleProfileClick = () => {
// // //     navigate("/profile");
// // //   };

// // //   // ✅ رفع الصورة الشخصية (معدل)
// // //   const handlePhotoUpload = async (e) => {
// // //     const file = e.target.files[0];
// // //     if (!file) return;

// // //     if (!file.type.startsWith("image/")) {
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ خطأ",
// // //         text: "الرجاء اختيار صورة فقط",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //       return;
// // //     }

// // //     if (file.size > 5 * 1024 * 1024) {
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ حجم كبير",
// // //         text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //       return;
// // //     }

// // //     const confirmResult = await Swal.fire({
// // //       title: "هل أنت متأكد؟",
// // //       text: "سيتم تحديث الصورة الشخصية",
// // //       icon: "question",
// // //       showCancelButton: true,
// // //       confirmButtonColor: "#d4af37",
// // //       cancelButtonColor: "#dc3545",
// // //       confirmButtonText: "نعم، ارفع",
// // //       cancelButtonText: "إلغاء",
// // //     });

// // //     if (!confirmResult.isConfirmed) return;

// // //     const formData = new FormData();
// // //     formData.append("photo", file);

// // //     try {
// // //       setUploadingPhoto(true);

// // //       Swal.fire({
// // //         title: "جاري الرفع...",
// // //         text: "الرجاء الانتظار",
// // //         allowOutsideClick: false,
// // //         didOpen: () => {
// // //           Swal.showLoading();
// // //         },
// // //       });

// // //       const token = localStorage.getItem("token");
// // //       const response = await api.updatePhoto(token, formData);

// // //       Swal.close();

// // //       if (response.success) {
// // //         // ✅ استخدام updateUser
// // //         updateUser({
// // //           ...user,
// // //           photo: response.photo,
// // //         });
// // //         setImageError(false);

// // //         Swal.fire({
// // //           icon: "success",
// // //           title: "✅ تم التحديث",
// // //           text: "تم تحديث الصورة الشخصية بنجاح",
// // //           timer: 1500,
// // //           showConfirmButton: false,
// // //         });
// // //       }
// // //     } catch (error) {
// // //       console.error("❌ خطأ في رفع الصورة:", error);
// // //       Swal.close();
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ فشل التحديث",
// // //         text: error.response?.data?.message || "حدث خطأ أثناء رفع الصورة",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //     } finally {
// // //       setUploadingPhoto(false);
// // //     }
// // //   };

// // //   // ✅ رفع صورة البانر (معدل)
// // //   const handleBannerUpload = async (e) => {
// // //     const file = e.target.files[0];
// // //     if (!file) return;

// // //     if (!file.type.startsWith("image/")) {
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ خطأ",
// // //         text: "الرجاء اختيار صورة فقط",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //       return;
// // //     }

// // //     if (file.size > 5 * 1024 * 1024) {
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ حجم كبير",
// // //         text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //       return;
// // //     }

// // //     const confirmResult = await Swal.fire({
// // //       title: "هل أنت متأكد؟",
// // //       text: "سيتم تحديث صورة الغلاف",
// // //       icon: "question",
// // //       showCancelButton: true,
// // //       confirmButtonColor: "#d4af37",
// // //       cancelButtonColor: "#dc3545",
// // //       confirmButtonText: "نعم، ارفع",
// // //       cancelButtonText: "إلغاء",
// // //     });

// // //     if (!confirmResult.isConfirmed) return;

// // //     const formData = new FormData();
// // //     formData.append("banner", file);

// // //     try {
// // //       setUploadingBanner(true);

// // //       Swal.fire({
// // //         title: "جاري الرفع...",
// // //         text: "الرجاء الانتظار",
// // //         allowOutsideClick: false,
// // //         didOpen: () => {
// // //           Swal.showLoading();
// // //         },
// // //       });

// // //       const token = localStorage.getItem("token");

// // //       // ✅ استخدام axios مباشرة
// // //       const axios = (await import("axios")).default;
// // //       const response = await axios.post(
// // //         "http://localhost:5000/api/users/profile/banner",
// // //         formData,
// // //         {
// // //           headers: {
// // //             Authorization: `Bearer ${token}`,
// // //             "Content-Type": "multipart/form-data",
// // //           },
// // //         },
// // //       );

// // //       Swal.close();

// // //       if (response.data && response.data.success) {
// // //         // ✅ استخدام updateUser
// // //         updateUser({
// // //           ...user,
// // //           banner: response.data.banner,
// // //         });
// // //         setBannerError(false);

// // //         Swal.fire({
// // //           icon: "success",
// // //           title: "✅ تم التحديث",
// // //           text: "تم تحديث صورة الغلاف بنجاح",
// // //           timer: 1500,
// // //           showConfirmButton: false,
// // //         });
// // //       }
// // //     } catch (error) {
// // //       console.error("❌ خطأ في رفع البانر:", error);
// // //       Swal.close();
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ فشل التحديث",
// // //         text:
// // //           error.response?.data?.message ||
// // //           error.message ||
// // //           "حدث خطأ أثناء رفع الغلاف",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //     } finally {
// // //       setUploadingBanner(false);
// // //     }
// // //   };
// // //   // ✅ حذف الصورة الشخصية
// // //   const handlePhotoDelete = async () => {
// // //     // التحقق من وجود صورة
// // //     if (!user?.photo) {
// // //       Swal.fire({
// // //         icon: "info",
// // //         title: "ℹ️ لا توجد صورة",
// // //         text: "لا توجد صورة شخصية للحذف",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //       return;
// // //     }

// // //     const confirmResult = await Swal.fire({
// // //       title: "⚠️ تحذير",
// // //       text: "هل أنت متأكد من حذف الصورة الشخصية؟",
// // //       icon: "warning",
// // //       showCancelButton: true,
// // //       confirmButtonColor: "#dc3545",
// // //       cancelButtonColor: "#6c757d",
// // //       confirmButtonText: "نعم، احذف",
// // //       cancelButtonText: "إلغاء",
// // //     });

// // //     if (!confirmResult.isConfirmed) return;

// // //     try {
// // //       Swal.fire({
// // //         title: "جاري الحذف...",
// // //         allowOutsideClick: false,
// // //         didOpen: () => {
// // //           Swal.showLoading();
// // //         },
// // //       });

// // //       const token = localStorage.getItem("token");

// // //       // استخدام axios مباشرة
// // //       const axios = (await import("axios")).default;
// // //       const response = await axios.delete(
// // //         "http://localhost:5000/api/users/profile/photo",
// // //         {
// // //           headers: {
// // //             Authorization: `Bearer ${token}`,
// // //           },
// // //         },
// // //       );

// // //       console.log("📦 رد السيرفر:", response.data);
// // //       Swal.close();

// // //       if (response.data && response.data.success) {
// // //         // تحديث فوري للمستخدم
// // //         updateUser({
// // //           ...user,
// // //           photo: null,
// // //         });
// // //         setImageError(false);

// // //         Swal.fire({
// // //           icon: "success",
// // //           title: "✅ تم الحذف",
// // //           text: "تم حذف الصورة الشخصية بنجاح",
// // //           timer: 1500,
// // //           showConfirmButton: false,
// // //         });
// // //       }
// // //     } catch (error) {
// // //       console.error("❌ خطأ في حذف الصورة:", error);
// // //       console.log("🔍 تفاصيل الخطأ:", error.response?.data);

// // //       Swal.close();

// // //       // عرض رسالة الخطأ من السيرفر
// // //       let errorMessage = "حدث خطأ أثناء حذف الصورة";

// // //       if (error.response?.data?.message) {
// // //         errorMessage = error.response.data.message;
// // //       } else if (error.response?.status === 400) {
// // //         errorMessage = "لا توجد صورة للحذف";
// // //       } else if (error.response?.status === 401) {
// // //         errorMessage = "يجب تسجيل الدخول أولاً";
// // //       } else if (error.response?.status === 404) {
// // //         errorMessage = "الصورة غير موجودة";
// // //       }

// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ فشل الحذف",
// // //         text: errorMessage,
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //     }
// // //   };

// // //   // ✅ باقي الدوال (حذف الصورة، حذف البانر) استخدم updateUser
// // //   // ✅ حذف صورة البانر
// // //   const handleBannerDelete = async () => {
// // //     // التحقق من وجود بانر
// // //     if (!user?.banner) {
// // //       Swal.fire({
// // //         icon: "info",
// // //         title: "ℹ️ لا يوجد غلاف",
// // //         text: "لا يوجد غلاف للحذف",
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //       return;
// // //     }

// // //     const confirmResult = await Swal.fire({
// // //       title: "⚠️ تحذير",
// // //       text: "هل أنت متأكد من حذف صورة الغلاف؟",
// // //       icon: "warning",
// // //       showCancelButton: true,
// // //       confirmButtonColor: "#dc3545",
// // //       cancelButtonColor: "#6c757d",
// // //       confirmButtonText: "نعم، احذف",
// // //       cancelButtonText: "إلغاء",
// // //     });

// // //     if (!confirmResult.isConfirmed) return;

// // //     try {
// // //       Swal.fire({
// // //         title: "جاري الحذف...",
// // //         allowOutsideClick: false,
// // //         didOpen: () => {
// // //           Swal.showLoading();
// // //         },
// // //       });

// // //       const token = localStorage.getItem("token");

// // //       // استخدام axios مباشرة
// // //       const axios = (await import("axios")).default;
// // //       const response = await axios.delete(
// // //         "http://localhost:5000/api/users/profile/banner",
// // //         {
// // //           headers: {
// // //             Authorization: `Bearer ${token}`,
// // //           },
// // //         },
// // //       );

// // //       console.log("📦 رد السيرفر:", response.data);
// // //       Swal.close();

// // //       if (response.data && response.data.success) {
// // //         // تحديث فوري للمستخدم
// // //         updateUser({
// // //           ...user,
// // //           banner: null,
// // //         });
// // //         setBannerError(false);

// // //         Swal.fire({
// // //           icon: "success",
// // //           title: "✅ تم الحذف",
// // //           text: "تم حذف صورة الغلاف بنجاح",
// // //           timer: 1500,
// // //           showConfirmButton: false,
// // //         });
// // //       }
// // //     } catch (error) {
// // //       console.error("❌ خطأ في حذف الغلاف:", error);
// // //       console.log("🔍 تفاصيل الخطأ:", error.response?.data);

// // //       Swal.close();

// // //       // عرض رسالة الخطأ من السيرفر
// // //       let errorMessage = "حدث خطأ أثناء حذف الغلاف";

// // //       if (error.response?.data?.message) {
// // //         errorMessage = error.response.data.message;
// // //       } else if (error.response?.status === 400) {
// // //         errorMessage = "لا يوجد غلاف للحذف";
// // //       } else if (error.response?.status === 401) {
// // //         errorMessage = "يجب تسجيل الدخول أولاً";
// // //       } else if (error.response?.status === 404) {
// // //         errorMessage = "الغلاف غير موجود";
// // //       }

// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "❌ فشل الحذف",
// // //         text: errorMessage,
// // //         confirmButtonColor: "#d4af37",
// // //       });
// // //     }
// // //   };

// // //   // ✅ عرض الصورة مع معالجة الأخطاء
// // //   const renderProfilePhoto = () => {
// // //     if (!user?.photo || imageError) {
// // //       return (
// // //         <div className="profile-avatar-placeholder">
// // //           <span className="profile-emoji">{user?.name?.charAt(0) || "👤"}</span>
// // //         </div>
// // //       );
// // //     }

// // //     return (
// // //       <img
// // //         src={user.photo}
// // //         alt={user.name}
// // //         className="profile-avatar-img"
// // //         onError={() => setImageError(true)}
// // //         onLoad={() => setImageError(false)}
// // //       />
// // //     );
// // //   };

// // //   return (
// // //     <div className="profile-sidebar">
// // //       {/* BANNER SECTION */}
// // //       <div className="profile-cover-small" style={{ position: "relative" }}>
// // //         {user?.banner && !bannerError ? (
// // //           <img
// // //             src={user.banner}
// // //             alt="banner"
// // //             className="banner-img-small"
// // //             onError={() => setBannerError(true)}
// // //           />
// // //         ) : (
// // //           <div className="banner-placeholder-small">
// // //             <span>📷 أضف غلاف</span>
// // //           </div>
// // //         )}

// // //         {/* Banner Controls */}
// // //         <div className="banner-actions-small">
// // //           <label
// // //             className={`btn-upload-banner-small ${uploadingBanner ? "disabled" : ""}`}
// // //           >
// // //             {uploadingBanner ? "جاري الرفع..." : "تغيير الغلاف"}
// // //             <input
// // //               type="file"
// // //               accept="image/*"
// // //               onChange={handleBannerUpload}
// // //               disabled={uploadingBanner}
// // //               style={{ display: "none" }}
// // //             />
// // //           </label>
// // //           {user?.banner && (
// // //             <button
// // //               className="btn-delete-banner-small"
// // //               onClick={handleBannerDelete}
// // //               disabled={uploadingBanner}
// // //             >
// // //               حذف
// // //             </button>
// // //           )}
// // //         </div>
// // //       </div>

// // //       {/* PROFILE PHOTO SECTION */}
// // //       <div className="profile-photo-container">
// // //         <div className="profile-photo-small">
// // //           {renderProfilePhoto()}

// // //           {/* Photo Controls */}
// // //           <div className="profile-photo-actions-small">
// // //             <label
// // //               className={`btn-upload-small ${uploadingPhoto ? "disabled" : ""}`}
// // //             >
// // //               {uploadingPhoto ? "جاري الرفع..." : "تغيير الصورة"}
// // //               <input
// // //                 type="file"
// // //                 accept="image/*"
// // //                 onChange={handlePhotoUpload}
// // //                 disabled={uploadingPhoto}
// // //                 style={{ display: "none" }}
// // //               />
// // //             </label>
// // //             {user?.photo && (
// // //               <button
// // //                 className="btn-delete-small"
// // //                 onClick={handlePhotoDelete}
// // //                 disabled={uploadingPhoto}
// // //               >
// // //                 حذف
// // //               </button>
// // //             )}
// // //           </div>
// // //         </div>
// // //       </div>

// // //       {/* USER INFO */}
// // //       <div className="profile-info-sidebar">
// // //         <h3 className="profile-name-sidebar">{user?.name || "مستخدم"}</h3>
// // //         <p className="profile-email-sidebar">{user?.email || "لا يوجد بريد"}</p>
// // //       </div>

// // //       {/* STATS */}
// // //       <div className="profile-stats-sidebar">
// // //         <div className="stat-item-sidebar">
// // //           <p className="stat-number-sidebar">{user?.followers || 0}</p>
// // //           <p className="stat-label-sidebar">المتابعون</p>
// // //         </div>
// // //         <div className="stat-item-sidebar">
// // //           <p className="stat-number-sidebar">{user?.following || 0}</p>
// // //           <p className="stat-label-sidebar">يتابع</p>
// // //         </div>
// // //         <div className="stat-item-sidebar">
// // //           <p className="stat-number-sidebar">{user?.posts || 0}</p>
// // //           <p className="stat-label-sidebar">المنشورات</p>
// // //         </div>
// // //       </div>

// // //       {/* VIEW PROFILE BUTTON */}
// // //       <button className="btn-profile-sidebar" onClick={handleProfileClick}>
// // //         عرض الملف الشخصي →
// // //       </button>

// // //       {/* Daily Tasbeeh */}
// // //       <DailyTasbeeh />

// // //       {/* Azkar Cards */}
// // //       <div className="azkar-card sidebar-card">
// // //         <h4>🌅 أذكار الصباح</h4>
// // //         <ul className="azkar-list">
// // //           {morningAzkar.map((azkar, index) => (
// // //             <li key={index}>{azkar}</li>
// // //           ))}
// // //         </ul>
// // //       </div>

// // //       <div className="azkar-card sidebar-card">
// // //         <h4>🌙 أذكار المساء</h4>
// // //         <ul className="azkar-list">
// // //           {eveningAzkar.map((azkar, index) => (
// // //             <li key={index}>{azkar}</li>
// // //           ))}
// // //         </ul>
// // //       </div>
// // //     </div>
// // //   );
// // // }
// // import { useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import { useAuth } from "../../context/AuthContext";
// // import api from "../../services/api";
// // import DailyTasbeeh from "./DailyTasbeeh";
// // import Swal from "sweetalert2";
// // import "./ProfileSidebar.css";

// // export default function ProfileSidebar() {
// //   const navigate = useNavigate();
// //   const { user, updateUser } = useAuth();
// //   const [uploadingPhoto, setUploadingPhoto] = useState(false);
// //   const [uploadingBanner, setUploadingBanner] = useState(false);
// //   const [imageError, setImageError] = useState(false);
// //   const [bannerError, setBannerError] = useState(false);

// //   const morningAzkar = [
// //     "أستغفر الله العظيم وأتوب إليه",
// //     "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم",
// //     "اللهم إني أسألك العفو والعافية في ديني ودنيايا",
// //   ];

// //   const eveningAzkar = [
// //     "أستغفر الله العظيم وأتوب إليه",
// //     "يا حي يا قيوم برحمتك أستغيث",
// //     "اللهم بك أصبحنا وبك أمسينا",
// //   ];

// //   const handleProfileClick = () => {
// //     navigate("/profile");
// //   };

// //   // ✅ رفع الصورة الشخصية
// //   const handlePhotoUpload = async (e) => {
// //     const file = e.target.files[0];
// //     if (!file) return;

// //     if (!file.type.startsWith("image/")) {
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ خطأ",
// //         text: "الرجاء اختيار صورة فقط",
// //         confirmButtonColor: "#d4af37",
// //       });
// //       return;
// //     }

// //     if (file.size > 5 * 1024 * 1024) {
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ حجم كبير",
// //         text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
// //         confirmButtonColor: "#d4af37",
// //       });
// //       return;
// //     }

// //     const confirmResult = await Swal.fire({
// //       title: "هل أنت متأكد؟",
// //       text: "سيتم تحديث الصورة الشخصية",
// //       icon: "question",
// //       showCancelButton: true,
// //       confirmButtonColor: "#d4af37",
// //       cancelButtonColor: "#dc3545",
// //       confirmButtonText: "نعم، ارفع",
// //       cancelButtonText: "إلغاء",
// //     });

// //     if (!confirmResult.isConfirmed) return;

// //     const formData = new FormData();
// //     formData.append("photo", file);

// //     try {
// //       setUploadingPhoto(true);

// //       Swal.fire({
// //         title: "جاري الرفع...",
// //         text: "الرجاء الانتظار",
// //         allowOutsideClick: false,
// //         didOpen: () => {
// //           Swal.showLoading();
// //         },
// //       });

// //       const token = localStorage.getItem("token");
// //       const response = await api.updatePhoto(token, formData);

// //       Swal.close();

// //       if (response.success) {
// //         updateUser({
// //           ...user,
// //           photo: response.photo,
// //         });
// //         setImageError(false);

// //         Swal.fire({
// //           icon: "success",
// //           title: "✅ تم التحديث",
// //           text: "تم تحديث الصورة الشخصية بنجاح",
// //           timer: 1500,
// //           showConfirmButton: false,
// //         });
// //       }
// //     } catch (error) {
// //       console.error("❌ خطأ في رفع الصورة:", error);
// //       Swal.close();
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ فشل التحديث",
// //         text: error.response?.data?.message || "حدث خطأ أثناء رفع الصورة",
// //         confirmButtonColor: "#d4af37",
// //       });
// //     } finally {
// //       setUploadingPhoto(false);
// //     }
// //   };

// //   // ✅ رفع صورة البانر
// //   const handleBannerUpload = async (e) => {
// //     const file = e.target.files[0];
// //     if (!file) return;

// //     if (!file.type.startsWith("image/")) {
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ خطأ",
// //         text: "الرجاء اختيار صورة فقط",
// //         confirmButtonColor: "#d4af37",
// //       });
// //       return;
// //     }

// //     if (file.size > 5 * 1024 * 1024) {
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ حجم كبير",
// //         text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
// //         confirmButtonColor: "#d4af37",
// //       });
// //       return;
// //     }

// //     const confirmResult = await Swal.fire({
// //       title: "هل أنت متأكد؟",
// //       text: "سيتم تحديث صورة الغلاف",
// //       icon: "question",
// //       showCancelButton: true,
// //       confirmButtonColor: "#d4af37",
// //       cancelButtonColor: "#dc3545",
// //       confirmButtonText: "نعم، ارفع",
// //       cancelButtonText: "إلغاء",
// //     });

// //     if (!confirmResult.isConfirmed) return;

// //     const formData = new FormData();
// //     formData.append("banner", file);

// //     try {
// //       setUploadingBanner(true);

// //       Swal.fire({
// //         title: "جاري الرفع...",
// //         text: "الرجاء الانتظار",
// //         allowOutsideClick: false,
// //         didOpen: () => {
// //           Swal.showLoading();
// //         },
// //       });

// //       const token = localStorage.getItem("token");
// //       const axios = (await import("axios")).default;
// //       const response = await axios.post(
// //         "http://localhost:5000/api/users/profile/banner",
// //         formData,
// //         {
// //           headers: {
// //             Authorization: `Bearer ${token}`,
// //             "Content-Type": "multipart/form-data",
// //           },
// //         },
// //       );

// //       Swal.close();

// //       if (response.data && response.data.success) {
// //         updateUser({
// //           ...user,
// //           banner: response.data.banner,
// //         });
// //         setBannerError(false);

// //         Swal.fire({
// //           icon: "success",
// //           title: "✅ تم التحديث",
// //           text: "تم تحديث صورة الغلاف بنجاح",
// //           timer: 1500,
// //           showConfirmButton: false,
// //         });
// //       }
// //     } catch (error) {
// //       console.error("❌ خطأ في رفع البانر:", error);
// //       Swal.close();
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ فشل التحديث",
// //         text:
// //           error.response?.data?.message ||
// //           error.message ||
// //           "حدث خطأ أثناء رفع الغلاف",
// //         confirmButtonColor: "#d4af37",
// //       });
// //     } finally {
// //       setUploadingBanner(false);
// //     }
// //   };

// //   // ✅ حذف الصورة الشخصية
// //   const handlePhotoDelete = async () => {
// //     if (!user?.photo) {
// //       Swal.fire({
// //         icon: "info",
// //         title: "ℹ️ لا توجد صورة",
// //         text: "لا توجد صورة شخصية للحذف",
// //         confirmButtonColor: "#d4af37",
// //       });
// //       return;
// //     }

// //     const confirmResult = await Swal.fire({
// //       title: "⚠️ تحذير",
// //       text: "هل أنت متأكد من حذف الصورة الشخصية؟",
// //       icon: "warning",
// //       showCancelButton: true,
// //       confirmButtonColor: "#dc3545",
// //       cancelButtonColor: "#6c757d",
// //       confirmButtonText: "نعم، احذف",
// //       cancelButtonText: "إلغاء",
// //     });

// //     if (!confirmResult.isConfirmed) return;

// //     try {
// //       Swal.fire({
// //         title: "جاري الحذف...",
// //         allowOutsideClick: false,
// //         didOpen: () => {
// //           Swal.showLoading();
// //         },
// //       });

// //       const token = localStorage.getItem("token");
// //       const axios = (await import("axios")).default;
// //       const response = await axios.delete(
// //         "http://localhost:5000/api/users/profile/photo",
// //         {
// //           headers: {
// //             Authorization: `Bearer ${token}`,
// //           },
// //         },
// //       );

// //       Swal.close();

// //       if (response.data && response.data.success) {
// //         updateUser({
// //           ...user,
// //           photo: null,
// //         });
// //         setImageError(false);

// //         Swal.fire({
// //           icon: "success",
// //           title: "✅ تم الحذف",
// //           text: "تم حذف الصورة الشخصية بنجاح",
// //           timer: 1500,
// //           showConfirmButton: false,
// //         });
// //       }
// //     } catch (error) {
// //       console.error("❌ خطأ في حذف الصورة:", error);
// //       Swal.close();
// //       let errorMessage = "حدث خطأ أثناء حذف الصورة";
// //       if (error.response?.data?.message) {
// //         errorMessage = error.response.data.message;
// //       }
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ فشل الحذف",
// //         text: errorMessage,
// //         confirmButtonColor: "#d4af37",
// //       });
// //     }
// //   };

// //   // ✅ حذف صورة البانر
// //   const handleBannerDelete = async () => {
// //     if (!user?.banner) {
// //       Swal.fire({
// //         icon: "info",
// //         title: "ℹ️ لا يوجد غلاف",
// //         text: "لا يوجد غلاف للحذف",
// //         confirmButtonColor: "#d4af37",
// //       });
// //       return;
// //     }

// //     const confirmResult = await Swal.fire({
// //       title: "⚠️ تحذير",
// //       text: "هل أنت متأكد من حذف صورة الغلاف؟",
// //       icon: "warning",
// //       showCancelButton: true,
// //       confirmButtonColor: "#dc3545",
// //       cancelButtonColor: "#6c757d",
// //       confirmButtonText: "نعم، احذف",
// //       cancelButtonText: "إلغاء",
// //     });

// //     if (!confirmResult.isConfirmed) return;

// //     try {
// //       Swal.fire({
// //         title: "جاري الحذف...",
// //         allowOutsideClick: false,
// //         didOpen: () => {
// //           Swal.showLoading();
// //         },
// //       });

// //       const token = localStorage.getItem("token");
// //       const axios = (await import("axios")).default;
// //       const response = await axios.delete(
// //         "http://localhost:5000/api/users/profile/banner",
// //         {
// //           headers: {
// //             Authorization: `Bearer ${token}`,
// //           },
// //         },
// //       );

// //       Swal.close();

// //       if (response.data && response.data.success) {
// //         updateUser({
// //           ...user,
// //           banner: null,
// //         });
// //         setBannerError(false);

// //         Swal.fire({
// //           icon: "success",
// //           title: "✅ تم الحذف",
// //           text: "تم حذف صورة الغلاف بنجاح",
// //           timer: 1500,
// //           showConfirmButton: false,
// //         });
// //       }
// //     } catch (error) {
// //       console.error("❌ خطأ في حذف الغلاف:", error);
// //       Swal.close();
// //       let errorMessage = "حدث خطأ أثناء حذف الغلاف";
// //       if (error.response?.data?.message) {
// //         errorMessage = error.response.data.message;
// //       }
// //       Swal.fire({
// //         icon: "error",
// //         title: "❌ فشل الحذف",
// //         text: errorMessage,
// //         confirmButtonColor: "#d4af37",
// //       });
// //     }
// //   };

// //   // ✅ عرض الصورة مع معالجة الأخطاء
// //   const renderProfilePhoto = () => {
// //     if (!user?.photo || imageError) {
// //       return (
// //         <div className="profile-photo-placeholder">
// //           <span className="profile-emoji">{user?.name?.charAt(0) || "👤"}</span>
// //         </div>
// //       );
// //     }
// //     return (
// //       <img
// //         src={user.photo}
// //         alt={user.name}
// //         className="profile-photo-img"
// //         onError={() => setImageError(true)}
// //         onLoad={() => setImageError(false)}
// //       />
// //     );
// //   };

// //   return (
// //     <div className="profile-sidebar">
// //       {/* BANNER */}
// //       <div className="banner-container">
// //         {user?.banner && !bannerError ? (
// //           <img
// //             src={user.banner}
// //             alt="banner"
// //             className="banner-image"
// //             onError={() => setBannerError(true)}
// //           />
// //         ) : (
// //           <div className="banner-placeholder">
// //             <span>📷 أضف غلاف</span>
// //           </div>
// //         )}
// //         <label className="banner-upload-label" title="رفع صورة الغلاف">
// //           📷
// //           <input
// //             type="file"
// //             accept="image/*"
// //             onChange={handleBannerUpload}
// //             disabled={uploadingBanner}
// //             hidden
// //           />
// //         </label>
// //         {user?.banner && (
// //           <button
// //             className="banner-delete-btn"
// //             onClick={handleBannerDelete}
// //             disabled={uploadingBanner}
// //             title="حذف الغلاف"
// //           >
// //             🗑️
// //           </button>
// //         )}
// //       </div>

// //       {/* PROFILE CARD */}
// //       {/* PROFILE CARD */}
// //       <div className="profile-card sidebar-card">
// //         <div className="profile-header">
// //           <div className="profile-photo-wrapper">
// //             <label className="profile-photo-upload">
// //               <div className="profile-photo">{renderProfilePhoto()}</div>
// //               <input
// //                 type="file"
// //                 accept="image/*"
// //                 onChange={handlePhotoUpload}
// //                 disabled={uploadingPhoto}
// //                 hidden
// //               />
// //               <span className="upload-badge">📷</span>
// //             </label>

// //             {/* ✅ زرار الحذف - يظهر عند Hover */}
// //             {user?.photo && (
// //               <button
// //                 className="photo-delete-btn"
// //                 onClick={handlePhotoDelete}
// //                 disabled={uploadingPhoto}
// //                 title="حذف الصورة"
// //               >
// //                 🗑️
// //               </button>
// //             )}
// //           </div>

// //           <div className="profile-info">
// //             <h4>{user?.name || "مستخدم"}</h4>
// //             <p className="profile-status">🟢 نشط</p>
// //           </div>
// //         </div>
// //         <button className="btn-profile" onClick={handleProfileClick}>
// //           عرض الملف الشخصي →
// //         </button>
// //       </div>

// //       {/* STATS CARD */}
// //       <div className="stats-card sidebar-card">
// //         <div className="stat-item">
// //           <span className="stat-icon">👥</span>
// //           <div className="stat-content">
// //             <p className="stat-label">الأصدقاء</p>
// //             <p className="stat-value">{user?.friends || 0}</p>
// //           </div>
// //         </div>
// //         <div className="stat-item">
// //           <span className="stat-icon">📝</span>
// //           <div className="stat-content">
// //             <p className="stat-label">المنشورات</p>
// //             <p className="stat-value">{user?.posts || 0}</p>
// //           </div>
// //         </div>
// //       </div>

// //       {/* DAILY TASBEEH */}
// //       <DailyTasbeeh />

// //       {/* AZKAR CARDS */}
// //       <div className="azkar-card sidebar-card">
// //         <h4>🌅 أذكار الصباح</h4>
// //         <ul className="azkar-list">
// //           {morningAzkar.map((azkar, index) => (
// //             <li key={index}>{azkar}</li>
// //           ))}
// //         </ul>
// //       </div>

// //       <div className="azkar-card sidebar-card">
// //         <h4>🌙 أذكار المساء</h4>
// //         <ul className="azkar-list">
// //           {eveningAzkar.map((azkar, index) => (
// //             <li key={index}>{azkar}</li>
// //           ))}
// //         </ul>
// //       </div>
// //     </div>
// //   );
// // }
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
// import api from "../../services/api";
// import DailyTasbeeh from "./DailyTasbeeh";
// import Swal from "sweetalert2";
// import "./ProfileSidebar.css";

// export default function ProfileSidebar() {
//   const navigate = useNavigate();
//   const { user, updateUser } = useAuth();
//   const [uploadingPhoto, setUploadingPhoto] = useState(false);
//   const [uploadingBanner, setUploadingBanner] = useState(false);
//   const [imageError, setImageError] = useState(false);
//   const [bannerError, setBannerError] = useState(false);

//   const morningAzkar = [
//     "أستغفر الله العظيم وأتوب إليه",
//     "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم",
//     "اللهم إني أسألك العفو والعافية في ديني ودنيايا",
//   ];

//   const eveningAzkar = [
//     "أستغفر الله العظيم وأتوب إليه",
//     "يا حي يا قيوم برحمتك أستغيث",
//     "اللهم بك أصبحنا وبك أمسينا",
//   ];

//   const handleProfileClick = () => {
//     navigate("/profile");
//   };

//   // ✅ رفع الصورة الشخصية
//   const handlePhotoUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       Swal.fire({
//         icon: "error",
//         title: "❌ خطأ",
//         text: "الرجاء اختيار صورة فقط",
//         confirmButtonColor: "#d4af37",
//       });
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       Swal.fire({
//         icon: "error",
//         title: "❌ حجم كبير",
//         text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
//         confirmButtonColor: "#d4af37",
//       });
//       return;
//     }

//     const confirmResult = await Swal.fire({
//       title: "هل أنت متأكد؟",
//       text: "سيتم تحديث الصورة الشخصية",
//       icon: "question",
//       showCancelButton: true,
//       confirmButtonColor: "#d4af37",
//       cancelButtonColor: "#dc3545",
//       confirmButtonText: "نعم، ارفع",
//       cancelButtonText: "إلغاء",
//     });

//     if (!confirmResult.isConfirmed) return;

//     const formData = new FormData();
//     formData.append("photo", file);

//     try {
//       setUploadingPhoto(true);

//       Swal.fire({
//         title: "جاري الرفع...",
//         text: "الرجاء الانتظار",
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.showLoading();
//         },
//       });

//       const token = localStorage.getItem("token");
//       const response = await api.updatePhoto(token, formData);

//       Swal.close();

//       if (response.success) {
//         updateUser({
//           ...user,
//           photo: response.photo,
//         });
//         setImageError(false);

//         Swal.fire({
//           icon: "success",
//           title: "✅ تم التحديث",
//           text: "تم تحديث الصورة الشخصية بنجاح",
//           timer: 1500,
//           showConfirmButton: false,
//         });
//       }
//     } catch (error) {
//       console.error("❌ خطأ في رفع الصورة:", error);
//       Swal.close();
//       Swal.fire({
//         icon: "error",
//         title: "❌ فشل التحديث",
//         text: error.response?.data?.message || "حدث خطأ أثناء رفع الصورة",
//         confirmButtonColor: "#d4af37",
//       });
//     } finally {
//       setUploadingPhoto(false);
//     }
//   };

//   // ✅ رفع صورة البانر
//   const handleBannerUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       Swal.fire({
//         icon: "error",
//         title: "❌ خطأ",
//         text: "الرجاء اختيار صورة فقط",
//         confirmButtonColor: "#d4af37",
//       });
//       return;
//     }

//     if (file.size > 5 * 1024 * 1024) {
//       Swal.fire({
//         icon: "error",
//         title: "❌ حجم كبير",
//         text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
//         confirmButtonColor: "#d4af37",
//       });
//       return;
//     }

//     const confirmResult = await Swal.fire({
//       title: "هل أنت متأكد؟",
//       text: "سيتم تحديث صورة الغلاف",
//       icon: "question",
//       showCancelButton: true,
//       confirmButtonColor: "#d4af37",
//       cancelButtonColor: "#dc3545",
//       confirmButtonText: "نعم، ارفع",
//       cancelButtonText: "إلغاء",
//     });

//     if (!confirmResult.isConfirmed) return;

//     const formData = new FormData();
//     formData.append("banner", file);

//     try {
//       setUploadingBanner(true);

//       Swal.fire({
//         title: "جاري الرفع...",
//         text: "الرجاء الانتظار",
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.showLoading();
//         },
//       });

//       const token = localStorage.getItem("token");
//       const axios = (await import("axios")).default;
//       const response = await axios.post(
//         "http://localhost:5000/api/users/profile/banner",
//         formData,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "multipart/form-data",
//           },
//         },
//       );

//       Swal.close();

//       if (response.data && response.data.success) {
//         updateUser({
//           ...user,
//           banner: response.data.banner,
//         });
//         setBannerError(false);

//         Swal.fire({
//           icon: "success",
//           title: "✅ تم التحديث",
//           text: "تم تحديث صورة الغلاف بنجاح",
//           timer: 1500,
//           showConfirmButton: false,
//         });
//       }
//     } catch (error) {
//       console.error("❌ خطأ في رفع البانر:", error);
//       Swal.close();
//       Swal.fire({
//         icon: "error",
//         title: "❌ فشل التحديث",
//         text:
//           error.response?.data?.message ||
//           error.message ||
//           "حدث خطأ أثناء رفع الغلاف",
//         confirmButtonColor: "#d4af37",
//       });
//     } finally {
//       setUploadingBanner(false);
//     }
//   };

//   // ✅ حذف الصورة الشخصية
//   const handlePhotoDelete = async () => {
//     if (!user?.photo) {
//       Swal.fire({
//         icon: "info",
//         title: "ℹ️ لا توجد صورة",
//         text: "لا توجد صورة شخصية للحذف",
//         confirmButtonColor: "#d4af37",
//       });
//       return;
//     }

//     const confirmResult = await Swal.fire({
//       title: "⚠️ تحذير",
//       text: "هل أنت متأكد من حذف الصورة الشخصية؟",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#dc3545",
//       cancelButtonColor: "#6c757d",
//       confirmButtonText: "نعم، احذف",
//       cancelButtonText: "إلغاء",
//     });

//     if (!confirmResult.isConfirmed) return;

//     try {
//       Swal.fire({
//         title: "جاري الحذف...",
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.showLoading();
//         },
//       });

//       const token = localStorage.getItem("token");
//       const axios = (await import("axios")).default;
//       const response = await axios.delete(
//         "http://localhost:4000/api/users/profile/photo",
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         },
//       );

//       Swal.close();

//       if (response.data && response.data.success) {
//         updateUser({
//           ...user,
//           photo: null,
//         });
//         setImageError(false);

//         Swal.fire({
//           icon: "success",
//           title: "✅ تم الحذف",
//           text: "تم حذف الصورة الشخصية بنجاح",
//           timer: 1500,
//           showConfirmButton: false,
//         });
//       }
//     } catch (error) {
//       console.error("❌ خطأ في حذف الصورة:", error);
//       Swal.close();
//       let errorMessage = "حدث خطأ أثناء حذف الصورة";
//       if (error.response?.data?.message) {
//         errorMessage = error.response.data.message;
//       }
//       Swal.fire({
//         icon: "error",
//         title: "❌ فشل الحذف",
//         text: errorMessage,
//         confirmButtonColor: "#d4af37",
//       });
//     }
//   };

//   // ✅ حذف صورة البانر
//   const handleBannerDelete = async () => {
//     if (!user?.banner) {
//       Swal.fire({
//         icon: "info",
//         title: "ℹ️ لا يوجد غلاف",
//         text: "لا يوجد غلاف للحذف",
//         confirmButtonColor: "#d4af37",
//       });
//       return;
//     }

//     const confirmResult = await Swal.fire({
//       title: "⚠️ تحذير",
//       text: "هل أنت متأكد من حذف صورة الغلاف؟",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#dc3545",
//       cancelButtonColor: "#6c757d",
//       confirmButtonText: "نعم، احذف",
//       cancelButtonText: "إلغاء",
//     });

//     if (!confirmResult.isConfirmed) return;

//     try {
//       Swal.fire({
//         title: "جاري الحذف...",
//         allowOutsideClick: false,
//         didOpen: () => {
//           Swal.showLoading();
//         },
//       });

//       const token = localStorage.getItem("token");
//       const axios = (await import("axios")).default;
//       const response = await axios.delete(
//         "http://localhost:4000/api/users/profile/banner",
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         },
//       );

//       Swal.close();

//       if (response.data && response.data.success) {
//         updateUser({
//           ...user,
//           banner: null,
//         });
//         setBannerError(false);

//         Swal.fire({
//           icon: "success",
//           title: "✅ تم الحذف",
//           text: "تم حذف صورة الغلاف بنجاح",
//           timer: 1500,
//           showConfirmButton: false,
//         });
//       }
//     } catch (error) {
//       console.error("❌ خطأ في حذف الغلاف:", error);
//       Swal.close();
//       let errorMessage = "حدث خطأ أثناء حذف الغلاف";
//       if (error.response?.data?.message) {
//         errorMessage = error.response.data.message;
//       }
//       Swal.fire({
//         icon: "error",
//         title: "❌ فشل الحذف",
//         text: errorMessage,
//         confirmButtonColor: "#d4af37",
//       });
//     }
//   };

//   // ✅ عرض الصورة مع معالجة الأخطاء
//   const renderProfilePhoto = () => {
//     if (!user?.photo || imageError) {
//       return (
//         <div className="profile-photo-placeholder">
//           <span className="profile-emoji">{user?.name?.charAt(0) || "👤"}</span>
//         </div>
//       );
//     }
//     return (
//       <img
//         src={user.photo}
//         alt={user.name}
//         className="profile-photo-img"
//         onError={() => setImageError(true)}
//         onLoad={() => setImageError(false)}
//       />
//     );
//   };

//   return (
//     <div className="profile-sidebar">
//       {/* BANNER */}
//       <div className="banner-container">
//         {user?.banner && !bannerError ? (
//           <img
//             src={user.banner}
//             alt="banner"
//             className="banner-image"
//             onError={() => setBannerError(true)}
//           />
//         ) : (
//           <div className="banner-placeholder">
//             <span className="light-text">📷 أضف غلاف</span>
//           </div>
//         )}
//         <label className="banner-upload-label" title="رفع صورة الغلاف">
//           📷
//           <input
//             type="file"
//             accept="image/*"
//             onChange={handleBannerUpload}
//             disabled={uploadingBanner}
//             hidden
//           />
//         </label>
//         {user?.banner && (
//           <button
//             className="banner-delete-btn"
//             onClick={handleBannerDelete}
//             disabled={uploadingBanner}
//             title="حذف الغلاف"
//           >
//             🗑️
//           </button>
//         )}
//       </div>

//       {/* PROFILE CARD مع الكلاسات الجديدة */}
//       <div className="profile-card sidebar-card">
//         <div className="profile-header">
//           <div className="profile-photo-wrapper">
//             <label className="profile-photo-upload">
//               <div className="profile-photo">{renderProfilePhoto()}</div>
//               <input
//                 type="file"
//                 accept="image/*"
//                 onChange={handlePhotoUpload}
//                 disabled={uploadingPhoto}
//                 hidden
//               />
//               <span className="upload-badge">📷</span>
//             </label>

//             {user?.photo && (
//               <button
//                 className="photo-delete-btn"
//                 onClick={handlePhotoDelete}
//                 disabled={uploadingPhoto}
//                 title="حذف الصورة"
//               >
//                 🗑️
//               </button>
//             )}
//           </div>

//           <div className="profile-info">
//             {/* ✅ استخدام كلاس hero-title للاسم */}
//             <h4 className="hero-title">{user?.name || "مستخدم"}</h4>
//             {/* ✅ استخدام كلاس status-badge للحالة */}
//             <span className="status-badge">🟢 نشط</span>
//           </div>
//         </div>

//         <button className="btn-profile" onClick={handleProfileClick}>
//           عرض الملف الشخصي →
//         </button>
//       </div>

//       {/* STATS CARD */}
//       <div className="stats-card sidebar-card">
//         <div className="stat-item">
//           <span className="stat-icon">👥</span>
//           <div className="stat-content">
//             <p className="stat-label">الأصدقاء</p>
//             <p className="stat-value">{user?.friends || 0}</p>
//           </div>
//         </div>
//         <div className="stat-item">
//           <span className="stat-icon">📝</span>
//           <div className="stat-content">
//             <p className="stat-label">المنشورات</p>
//             <p className="stat-value">{user?.posts || 0}</p>
//           </div>
//         </div>
//       </div>

//       {/* DAILY TASBEEH */}
//       <DailyTasbeeh />

//       {/* AZKAR CARDS مع تحسين الخطوط */}
//       <div className="azkar-card sidebar-card">
//         <h4 className="section-title">🌅 أذكار الصباح</h4>
//         <ul className="azkar-list">
//           {morningAzkar.map((azkar, index) => (
//             <li key={index} className="normal-text">
//               {azkar}
//             </li>
//           ))}
//         </ul>
//       </div>

//       <div className="azkar-card sidebar-card">
//         <h4 className="section-title">🌙 أذكار المساء</h4>
//         <ul className="azkar-list">
//           {eveningAzkar.map((azkar, index) => (
//             <li key={index} className="normal-text">
//               {azkar}
//             </li>
//           ))}
//         </ul>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import DailyTasbeeh from "./DailyTasbeeh";
import axios from "axios";
import Swal from "sweetalert2";
import "./ProfileSidebar.css";

export default function ProfileSidebar() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [bannerError, setBannerError] = useState(false);

  // ✅ State لإحصائيات المستخدم
  const [userStats, setUserStats] = useState({
    postsCount: 0,
    friendsCount: 0,
    followersCount: 0,
    followingCount: 0,
  });
  const [statsLoading, setStatsLoading] = useState(false);

  const morningAzkar = [
    "أستغفر الله العظيم وأتوب إليه",
    "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم",
    "اللهم إني أسألك العفو والعافية في ديني ودنيايا",
  ];

  const eveningAzkar = [
    "أستغفر الله العظيم وأتوب إليه",
    "يا حي يا قيوم برحمتك أستغيث",
    "اللهم بك أصبحنا وبك أمسينا",
  ];

  // ✅ جلب إحصائيات المستخدم
  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user?.id) return;

      try {
        setStatsLoading(true);

        // جلب منشورات المستخدم
        const postsResponse = await api.getUserPosts(user.id);
        const postsCount = postsResponse?.posts?.length || 0;

        // جلب الأصدقاء (لو API موجود)
        let friendsCount = 0;
        try {
          const friendsResponse = await api.getFriends?.();
          friendsCount = friendsResponse?.friends?.length || 0;
        } catch {
          // ✅ استخدام _ بدلاً من error
          console.log("⚠️ Friends API غير متاح");
        }

        setUserStats({
          postsCount,
          friendsCount,
          followersCount: user?.followers || 0,
          followingCount: user?.following || 0,
        });
      } catch (error) {
        // ✅ هنا بنستخدم error لأننا محتاجينه
        console.error("❌ خطأ في جلب الإحصائيات:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchUserStats();
  }, [user?.id, user?.followers, user?.following]);

  const handleProfileClick = () => {
    navigate("/profile");
  };

  // ✅ رفع الصورة الشخصية
  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // التحقق من نوع الملف
    if (!file.type.startsWith("image/")) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: "الرجاء اختيار صورة فقط",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    // التحقق من الحجم
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "❌ حجم كبير",
        text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    const confirmResult = await Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم تحديث الصورة الشخصية",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d4af37",
      cancelButtonColor: "#dc3545",
      confirmButtonText: "نعم، ارفع",
      cancelButtonText: "إلغاء",
    });

    if (!confirmResult.isConfirmed) return;

    const formData = new FormData();
    formData.append("photo", file);

    try {
      setUploadingPhoto(true);

      Swal.fire({
        title: "جاري الرفع...",
        text: "الرجاء الانتظار",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const token = localStorage.getItem("token");

      // ✅ استخدم axios مباشرة بدون apiClient
      const response = await axios.post(
        "http://localhost:5000/api/users/profile/photo",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // ❌ متحطش Content-Type هنا
          },
        },
      );

      Swal.close();

      if (response.data.success) {
        updateUser({
          ...user,
          photo: response.data.photo,
        });
        setImageError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم التحديث",
          text: "تم تحديث الصورة الشخصية بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("❌ خطأ في رفع الصورة:", error);
      Swal.close();

      let errorMessage = "حدث خطأ أثناء رفع الصورة";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Swal.fire({
        icon: "error",
        title: "❌ فشل التحديث",
        text: errorMessage,
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  // ✅ رفع صورة البانر
  // ✅ رفع صورة البانر (الحل النهائي)
  const handleBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // التحقق من نوع الملف
    if (!file.type.startsWith("image/")) {
      Swal.fire({
        icon: "error",
        title: "❌ خطأ",
        text: "الرجاء اختيار صورة فقط",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    // التحقق من الحجم
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        icon: "error",
        title: "❌ حجم كبير",
        text: "حجم الصورة كبير جداً (الحد الأقصى 5 ميجابايت)",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    const confirmResult = await Swal.fire({
      title: "هل أنت متأكد؟",
      text: "سيتم تحديث صورة الغلاف",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d4af37",
      cancelButtonColor: "#dc3545",
      confirmButtonText: "نعم، ارفع",
      cancelButtonText: "إلغاء",
    });

    if (!confirmResult.isConfirmed) return;

    const formData = new FormData();
    formData.append("banner", file);

    try {
      setUploadingBanner(true);

      Swal.fire({
        title: "جاري الرفع...",
        text: "الرجاء الانتظار",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const token = localStorage.getItem("token");

      // ✅ استخدام axios مباشرة بدون apiClient
      const response = await axios.post(
        "http://localhost:5000/api/users/profile/banner",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // ❌ متحطش Content-Type هنا، خلي axios يضبطها لوحده
          },
        },
      );

      Swal.close();

      if (response.data && response.data.success) {
        // ✅ تحديث المستخدم في Context
        updateUser({
          ...user,
          banner: response.data.banner,
        });
        setBannerError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم التحديث",
          text: "تم تحديث صورة الغلاف بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        throw new Error(response.data?.message || "فشل التحديث");
      }
    } catch (error) {
      console.error("❌ خطأ في رفع البانر:", error);
      Swal.close();

      // رسالة الخطأ المناسبة
      let errorMessage = "حدث خطأ أثناء رفع الغلاف";

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.status === 401) {
        errorMessage = "يجب تسجيل الدخول أولاً";
      } else if (error.response?.status === 413) {
        errorMessage = "حجم الملف كبير جداً";
      }

      Swal.fire({
        icon: "error",
        title: "❌ فشل التحديث",
        text: errorMessage,
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setUploadingBanner(false);
    }
  };

  // ✅ حذف الصورة الشخصية
  const handlePhotoDelete = async () => {
    if (!user?.photo) {
      Swal.fire({
        icon: "info",
        title: "ℹ️ لا توجد صورة",
        text: "لا توجد صورة شخصية للحذف",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    const confirmResult = await Swal.fire({
      title: "⚠️ تحذير",
      text: "هل أنت متأكد من حذف الصورة الشخصية؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    });

    if (!confirmResult.isConfirmed) return;

    try {
      Swal.fire({
        title: "جاري الحذف...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const token = localStorage.getItem("token");
      const axios = (await import("axios")).default;
      const response = await axios.delete(
        "http://localhost:5000/api/users/profile/photo",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      Swal.close();

      if (response.data && response.data.success) {
        updateUser({
          ...user,
          photo: null,
        });
        setImageError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم الحذف",
          text: "تم حذف الصورة الشخصية بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("❌ خطأ في حذف الصورة:", error);
      Swal.close();
      let errorMessage = "حدث خطأ أثناء حذف الصورة";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      Swal.fire({
        icon: "error",
        title: "❌ فشل الحذف",
        text: errorMessage,
        confirmButtonColor: "#d4af37",
      });
    }
  };

  // ✅ حذف صورة البانر
  const handleBannerDelete = async () => {
    if (!user?.banner) {
      Swal.fire({
        icon: "info",
        title: "ℹ️ لا يوجد غلاف",
        text: "لا يوجد غلاف للحذف",
        confirmButtonColor: "#d4af37",
      });
      return;
    }

    const confirmResult = await Swal.fire({
      title: "⚠️ تحذير",
      text: "هل أنت متأكد من حذف صورة الغلاف؟",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "نعم، احذف",
      cancelButtonText: "إلغاء",
    });

    if (!confirmResult.isConfirmed) return;

    try {
      Swal.fire({
        title: "جاري الحذف...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const token = localStorage.getItem("token");
      const axios = (await import("axios")).default;
      const response = await axios.delete(
        "http://localhost:5000/api/users/profile/banner",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      Swal.close();

      if (response.data && response.data.success) {
        updateUser({
          ...user,
          banner: null,
        });
        setBannerError(false);

        Swal.fire({
          icon: "success",
          title: "✅ تم الحذف",
          text: "تم حذف صورة الغلاف بنجاح",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      console.error("❌ خطأ في حذف الغلاف:", error);
      Swal.close();
      let errorMessage = "حدث خطأ أثناء حذف الغلاف";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      Swal.fire({
        icon: "error",
        title: "❌ فشل الحذف",
        text: errorMessage,
        confirmButtonColor: "#d4af37",
      });
    }
  };

  // ✅ عرض الصورة مع معالجة الأخطاء
  const renderProfilePhoto = () => {
    if (!user?.photo || imageError) {
      return (
        <div className="profile-photo-placeholder">
          <span className="profile-emoji">{user?.name?.charAt(0) || "👤"}</span>
        </div>
      );
    }
    return (
      <img
        src={user.photo}
        alt={user.name}
        className="profile-photo-img"
        onError={() => setImageError(true)}
        onLoad={() => setImageError(false)}
      />
    );
  };

  return (
    <div className="profile-sidebar">
      {/* BANNER */}
      <div className="banner-container">
        {user?.banner && !bannerError ? (
          <img
            src={user.banner}
            alt="banner"
            className="banner-image"
            onError={() => setBannerError(true)}
          />
        ) : (
          <div className="banner-placeholder">
            <span className="light-text">📷 أضف غلاف</span>
          </div>
        )}
        <label className="banner-upload-label" title="رفع صورة الغلاف">
          📷
          <input
            type="file"
            accept="image/*"
            onChange={handleBannerUpload}
            disabled={uploadingBanner}
            hidden
          />
        </label>
        {user?.banner && (
          <button
            className="banner-delete-btn"
            onClick={handleBannerDelete}
            disabled={uploadingBanner}
            title="حذف الغلاف"
          >
            🗑️
          </button>
        )}
      </div>

      {/* PROFILE CARD مع الكلاسات الجديدة */}
      <div className="profile-card sidebar-card">
        <div className="profile-header">
          <div className="profile-photo-wrapper">
            <label className="profile-photo-upload">
              <div className="profile-photo">{renderProfilePhoto()}</div>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                hidden
              />
              <span className="upload-badge">📷</span>
            </label>

            {user?.photo && (
              <button
                className="photo-delete-btn"
                onClick={handlePhotoDelete}
                disabled={uploadingPhoto}
                title="حذف الصورة"
              >
                🗑️
              </button>
            )}
          </div>

          <div className="profile-info">
            <h4 className="hero-title">{user?.name || "مستخدم"}</h4>
            <span className="status-badge">🟢 نشط</span>
          </div>
        </div>

        <button className="btn-profile" onClick={handleProfileClick}>
          عرض الملف الشخصي →
        </button>
      </div>

      {/* STATS CARD - مع الأرقام الحقيقية */}
      <div className="stats-card sidebar-card">
        <div className="stat-item">
          <span className="stat-icon">👥</span>
          <div className="stat-content">
            <p className="stat-label">الأصدقاء</p>
            <p className="stat-value">
              {statsLoading ? "..." : userStats.friendsCount}
            </p>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">📝</span>
          <div className="stat-content">
            <p className="stat-label">المنشورات</p>
            <p className="stat-value">
              {statsLoading ? "..." : userStats.postsCount}
            </p>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">👁️</span>
          <div className="stat-content">
            <p className="stat-label">المتابعون</p>
            <p className="stat-value">
              {statsLoading ? "..." : userStats.followersCount}
            </p>
          </div>
        </div>
        <div className="stat-item">
          <span className="stat-icon">🔄</span>
          <div className="stat-content">
            <p className="stat-label">يتابع</p>
            <p className="stat-value">
              {statsLoading ? "..." : userStats.followingCount}
            </p>
          </div>
        </div>
      </div>

      {/* DAILY TASBEEH */}
      <DailyTasbeeh />

      {/* AZKAR CARDS مع تحسين الخطوط */}
      <div className="azkar-card sidebar-card">
        <h4 className="section-title">🌅 أذكار الصباح</h4>
        <ul className="azkar-list">
          {morningAzkar.map((azkar, index) => (
            <li key={index} className="normal-text">
              {azkar}
            </li>
          ))}
        </ul>
      </div>

      <div className="azkar-card sidebar-card">
        <h4 className="section-title">🌙 أذكار المساء</h4>
        <ul className="azkar-list">
          {eveningAzkar.map((azkar, index) => (
            <li key={index} className="normal-text">
              {azkar}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
