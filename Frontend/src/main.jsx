// import React from "react";
// import { Routes, Route } from "react-router-dom";
// import Signup from "./pages/Signup";
// import Dashboard from "./components/Dashboard";
// import App from "./App";
// Main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom"; // ✅ هنا مرة واحدة
import { DarkModeProvider } from "./context/DarkModeContext"; // استيراد Provider
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import AOS from 'aos';
import 'aos/dist/aos.css'; // ✅ استيراد ملف CSS الخاص بـ AOS

// تهيئة AOS
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./index.css";
AOS.init({
  duration: 800, // مدة الأنيميشن بالملي ثانية
  once: false, // هل يتكرر الأنيميشن عند كل تمرير
  mirror: true, // هل يعمل عند التمرير للأعلى أيضاً
  offset: 100, // المسافة قبل بدء الأنيميشن (بالبكسل)
  delay: 0, // تأخير البدء
  easing: 'ease-in-out', // نوع الحركة
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter> {/* ✅ هنا مرة واحدة */}
      <DarkModeProvider> {/* ✅ DarkModeProvider داخل Router */}
        <AuthProvider>
        <App />
        </AuthProvider>
      </DarkModeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
