// src/components/DailyQuestion.jsx
import React, { useState, useEffect } from "react";
import api from "../services/api";
import "./DailyQuestion.css";

export default function DailyQuestion() {
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [options, setOptions] = useState([]);

  useEffect(() => {
    fetchDailyQuestion();
  }, []);

  const fetchDailyQuestion = async () => {
    try {
      setLoading(true);
      const response = await DailyAPI.getDailyQuestion();

      console.log("📦 البيانات من السيرفر:", response.data);

      if (response?.success) {
        setQuestion(response.data);

        // تحويل options
        if (response.data?.options) {
          try {
            if (Array.isArray(response.data.options)) {
              setOptions(response.data.options);
            } else if (typeof response.data.options === "string") {
              const parsedOptions = JSON.parse(response.data.options);
              setOptions(Array.isArray(parsedOptions) ? parsedOptions : []);
            } else {
              setOptions([]);
            }
          } catch (error) {
            console.error("❌ فشل تحويل options:", error);
            setOptions([]);
          }
        } else {
          setOptions([]);
        }
      } else {
        setError("لا توجد أسئلة متاحة");
      }
    } catch (error) {
      console.error("❌ خطأ في جلب السؤال:", error);
      setError("فشل تحميل السؤال");
    } finally {
      setLoading(false);
    }
  };
  const handleAnswer = async (index) => {
    setSelectedAnswer(index);
    setShowResult(false);

    try {
      console.log("📤 بنبعت إجابة:", {
        questionId: question.id,
        answerIndex: index,
      });

      const response = await DailyAPI.checkDailyAnswer(question.id, index);

      console.log("📦 رد السيرفر:", response);

      if (response?.success) {
        // ✅ لو نجح
        setResult({
          isCorrect: response.isCorrect,
          explanation: response.explanation,
        });
        setShowResult(true);
      } else if (
        response?.requiresLogin ||
        response?.message?.includes("تسجيل الدخول")
      ) {
        // ✅ لو السيرفر طلب تسجيل دخول
        alert("عذراً، يجب تسجيل الدخول أولاً للإجابة على الأسئلة");
        // تقدر تحول المستخدم لصفحة login هنا لو عايز
        // navigate('/login');
      } else {
        // ❌ لو فشل لسبب تاني
        alert(response?.message || "حدث خطأ");
      }
    } catch (error) {
      console.error("❌ خطأ في التحقق:", error);
      alert("حدث خطأ في الاتصال بالسيرفر");
    }
  };
  if (loading)
    return <div className="daily-question-loading">جاري التحميل...</div>;
  if (error) return <div className="daily-question-error">{error}</div>;
  if (!question) return null;

  const displayOptions = Array.isArray(options) ? options : [];

  return (
    <div className="daily-question-container">
      <div className="daily-question-header">
        <h2>📅 سؤال اليوم</h2>
        <div className="question-meta">
          {question.category && (
            <span className="category">{question.category}</span>
          )}
          <span className={`difficulty ${question.difficulty}`}>
            {question.difficulty === "easy"
              ? "سهل"
              : question.difficulty === "medium"
                ? "متوسط"
                : "صعب"}
          </span>
        </div>
      </div>

      <div className="question-card">
        <h3>{question.question}</h3>

        <div className="options">
          {displayOptions.length > 0 ? (
            displayOptions.map((option, index) => (
              <button
                key={index}
                className={`option-btn ${
                  showResult && selectedAnswer === index
                    ? result?.isCorrect
                      ? "correct"
                      : "wrong"
                    : ""
                }`}
                onClick={() => handleAnswer(index)}
                disabled={showResult}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="option-text">{option}</span>
              </button>
            ))
          ) : (
            <p>لا توجد خيارات متاحة</p>
          )}
        </div>

        {showResult && result && (
          <div className="result-section">
            <div
              className={`result-message ${result.isCorrect ? "correct" : "wrong"}`}
            >
              {result.isCorrect ? "✅ إجابة صحيحة! أحسنت" : "❌ إجابة خاطئة"}
            </div>
            {result.explanation && (
              <div className="explanation">
                <p>{result.explanation}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
