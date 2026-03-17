// src/context/DarkModeContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const DarkModeContext = createContext();

export const useDarkMode = () => {
  const context = useContext(DarkModeContext);
  if (!context) {
    throw new Error('useDarkMode must be used within DarkModeProvider');
  }
  return context;
};

export const DarkModeProvider = ({ children }) => {
  // استرجاع الحالة المحفوظة من localStorage
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const savedMode = localStorage.getItem('darkMode');
      return savedMode ? JSON.parse(savedMode) : false;
    } catch (error) {
      console.error("❌ [DarkMode] خطأ في قراءة localStorage:", error.message);
      return false;
    }
  });

  // تطبيق الوضع وتخزينه عند التغيير
  useEffect(() => {
    try {
      localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
      
      if (isDarkMode) {
        document.documentElement.classList.add('dark-mode');
        document.body.classList.add('dark-mode');
        console.log('🌙 [DarkMode] تم التبديل للوضع الليلي');
      } else {
        document.documentElement.classList.remove('dark-mode');
        document.body.classList.remove('dark-mode');
        console.log('☀️ [DarkMode] تم التبديل للوضع النهاري');
      }
    } catch (error) {
      console.error("❌ [DarkMode] خطأ في تطبيق الوضع:", error.message);
    }
  }, [isDarkMode]);

  // تطبيق الوضع المحفوظ عند تحميل التطبيق
  useEffect(() => {
    try {
      const savedMode = localStorage.getItem('darkMode');
      if (savedMode) {
        const shouldBeDark = JSON.parse(savedMode);
        if (shouldBeDark) {
          document.documentElement.classList.add('dark-mode');
          document.body.classList.add('dark-mode');
        }
      }
    } catch (error) {
      console.error("❌ [DarkMode] خطأ في تطبيق الوضع المحفوظ:", error.message);
    }
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  const value = {
    isDarkMode,
    toggleDarkMode,
  };

  return (
    <DarkModeContext.Provider value={value}>
      {children}
    </DarkModeContext.Provider>
  );
};