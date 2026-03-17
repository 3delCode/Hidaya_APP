// src/pages/Competitions.jsx
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import QuestionCard from "./QuestionCard";
import Timer from "./Timer";
import api from "../services/api";
import Swal from "sweetalert2";
import "./Competitions.css";

export default function Competitions() {
  const navigate = useNavigate();

  // حالات اللعبة
  const [competitions, setCompetitions] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState("easy");
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [competitionId, setCompetitionId] = useState(null);
  const [lastAnswerResult, setLastAnswerResult] = useState(null);
  const [error, setError] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // جلب المسابقات عند التحميل
  useEffect(() => {
    fetchCompetitions();
  }, []);

  const fetchCompetitions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.getCompetitions();

      if (response.success) {
        setCompetitions(response.competitions || []);
      } else {
        setCompetitions([]);
        setError("فشل تحميل المسابقات");
      }
    } catch (error) {
      console.error("❌ خطأ في جلب المسابقات:", error);
      setCompetitions([]);
      setError(error.message || "حدث خطأ في الاتصال");
      
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: "فشل تحميل المسابقات",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setLoading(false);
    }
  };

  // فلترة المسابقات حسب المستوى المختار
  const filteredCompetitions = competitions.filter((comp) => {
    if (selectedLevel === "easy") return comp.difficulty === "easy";
    if (selectedLevel === "medium") return comp.difficulty === "medium";
    if (selectedLevel === "hard") return comp.difficulty === "hard";
    return true;
  });

  // بدء مسابقة
  const startGame = async (competitionId) => {
    try {
      setLoading(true);
      setError(null);
      setCompetitionId(competitionId);
      
      const response = await api.startCompetition(competitionId);

      if (response.success) {
        setSessionId(response.sessionId);
        
        const questionsData = response.questions || [];
        setQuestions(questionsData);
        setCurrentQuestionIndex(0);
        setScore(0);
        setCorrectAnswers(0);
        setShowResult(false);
        setGameStarted(true);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setLastAnswerResult(null);
        setStartTime(Date.now());
        setElapsedTime(0);
      } else {
        throw new Error(response.message || "فشل بدء المسابقة");
      }
    } catch (error) {
      console.error("❌ خطأ في بدء المسابقة:", error);
      
      Swal.fire({
        icon: "error",
        title: "خطأ",
        text: error.message || "حدث خطأ في بدء المسابقة",
        confirmButtonColor: "#d4af37",
      });
    } finally {
      setLoading(false);
    }
  };

  // حساب الوقت المنقضي
  useEffect(() => {
    let interval;
    if (gameStarted && !showResult && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStarted, showResult, startTime]);

  // معالجة انتهاء الوقت
  const handleTimeOut = useCallback(() => {
    if (!isAnswered) {
      setIsAnswered(true);
      setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
          setSelectedAnswer(null);
          setIsAnswered(false);
          setLastAnswerResult(null);
        } else {
          completeGame();
        }
      }, 1000);
    }
  }, [isAnswered, currentQuestionIndex, questions.length]);

  // التحقق من إجابة
  const handleAnswer = async (optionIndex) => {
    if (isAnswered || !sessionId || !questions[currentQuestionIndex]) return;

    setIsAnswered(true);
    setSelectedAnswer(optionIndex);
    setSubmitting(true);

    const currentQuestion = questions[currentQuestionIndex];

    try {
      const response = await api.checkAnswer(sessionId, currentQuestion.id, optionIndex);
      
      setLastAnswerResult({
        isCorrect: response.isCorrect,
        selectedOption: optionIndex,
        questionId: currentQuestion.id,
        pointsEarned: response.pointsEarned || 0,
        correctAnswer: response.correctAnswer
      });
      
      if (response.success && response.isCorrect) {
        setScore((prev) => prev + (response.pointsEarned || currentQuestion.points || 10));
        setCorrectAnswers((prev) => prev + 1);
      }
    } catch (error) {
      console.error("❌ خطأ في إرسال الإجابة:", error);
      
      setLastAnswerResult({
        isCorrect: false,
        selectedOption: optionIndex,
        questionId: currentQuestion.id,
        pointsEarned: 0,
        correctAnswer: null,
        error: true
      });
    } finally {
      setSubmitting(false);
    }

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setLastAnswerResult(null);
      } else {
        completeGame();
      }
    }, 1500);
  };

  // حفظ النتيجة
  const saveScore = async () => {
    const token = localStorage.getItem("token");
    
    if (!token || !competitionId) return;
    
    try {
      // استخدام finishCompetition بدلاً من saveResult
      const response = await api.finishCompetition(
        competitionId,
        score,
        questions.length,
        correctAnswers,
        elapsedTime
      );
      
      if (response.success) {
        console.log("✅ تم حفظ النتيجة:", response);
      }
      
      return response;
    } catch (error) {
      console.error('❌ خطأ في حفظ النتيجة:', error);
      
      // محاولة استخدام saveResult كبديل
      try {
        const response = await api.saveResult(token, competitionId, score, questions.length);
        console.log("✅ تم حفظ النتيجة (طريقة بديلة):", response);
        return response;
      } catch (e) {
        console.error('❌ فشلت كل محاولات حفظ النتيجة:', e);
        return null;
      }
    }
  };

  // إنهاء المسابقة
  const completeGame = async () => {
    setShowResult(true);
    await saveScore();
    setLastAnswerResult(null);
  };

  // اللعب مرة أخرى
  const playAgain = () => {
    setGameStarted(false);
    setSessionId(null);
    setCompetitionId(null);
    setLastAnswerResult(null);
    setQuestions([]);
    setScore(0);
    setCorrectAnswers(0);
    setCurrentQuestionIndex(0);
    setElapsedTime(0);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const maxPossibleScore = questions.reduce((total, q) => total + (q.points || 10), 0);

  return (
    <div className="competitions-page">
      <div className="competitions-container">
        <div className="competitions-header">
          <button className="back-btn" onClick={() => navigate(-1)}>🔙 رجوع</button>
          <h1>🏆 المسابقات الدينية</h1>
          <button className="refresh-btn" onClick={fetchCompetitions}>🔄 تحديث</button>
        </div>

        <div className="competitions-content">
          {loading && (
            <div className="loading-screen">
              <div className="spinner"></div>
              <p>جاري تحميل المسابقات...</p>
            </div>
          )}

          {error && !loading && (
            <div className="error-screen">
              <p>❌ {error}</p>
              <button onClick={fetchCompetitions}>إعادة المحاولة</button>
            </div>
          )}

          {!loading && !error && !gameStarted && !showResult && (
            <div className="start-screen">
              <h2>اختر مستوى الصعوبة</h2>

              <div className="level-selector">
                <button
                  className={`level-btn ${selectedLevel === "easy" ? "active" : ""}`}
                  onClick={() => setSelectedLevel("easy")}
                >
                  🟢 سهل
                </button>
                <button
                  className={`level-btn ${selectedLevel === "medium" ? "active" : ""}`}
                  onClick={() => setSelectedLevel("medium")}
                >
                  🟡 متوسط
                </button>
                <button
                  className={`level-btn ${selectedLevel === "hard" ? "active" : ""}`}
                  onClick={() => setSelectedLevel("hard")}
                >
                  🔴 صعب
                </button>
              </div>

              <h3>المسابقات المتاحة:</h3>
              <div className="competitions-list">
                {filteredCompetitions.length > 0 ? (
                  filteredCompetitions.map((comp) => (
                    <div key={comp.id} className="competition-card">
                      <h3>{comp.title}</h3>
                      <p>{comp.description}</p>
                      <div className="competition-meta">
                        <span className={`status ${comp.status}`}>
                          {comp.status === "active" ? "🟢 متاحة" : "🔴 غير متاحة"}
                        </span>
                        <span>❓ {comp.total_questions || 0} أسئلة</span>
                        <span>📊 المستوى: {
                          comp.difficulty === "easy" ? "سهل" : 
                          comp.difficulty === "medium" ? "متوسط" : "صعب"
                        }</span>
                        <span>📅 {comp.start_date ? new Date(comp.start_date).toLocaleDateString('ar-EG') : 'غير محدد'}</span>
                        {comp.prize && (
                          <span>🏆 الجائزة: {comp.prize}</span>
                        )}
                      </div>
                      <button
                        className="start-btn"
                        onClick={() => startGame(comp.id)}
                        disabled={comp.status !== "active"}
                      >
                        {comp.status === "active" ? "🚀 ابدأ المسابقة" : "غير متاحة"}
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="no-competitions">لا توجد مسابقات في هذا المستوى</p>
                )}
              </div>

              <div className="game-rules">
                <h3>📋 قواعد المسابقة:</h3>
                <ul>
                  <li>⏱️ 30 ثانية لكل سؤال</li>
                  <li>✅ النقاط حسب صعوبة السؤال</li>
                  <li>🏁 المسابقة عبارة عن {questions.length || "10"} أسئلة</li>
                  <li>📊 النتائج تظهر في النهاية</li>
                </ul>
              </div>
            </div>
          )}

          {gameStarted && showResult && (
            <div className="result-screen">
              <h2>🎉 انتهت المسابقة!</h2>
              <div className="score-card">
                <div className="final-score">
                  <span>نقاطك:</span> 
                  <span className="score-value">{score}</span>
                </div>
                <div className="max-score">
                  <span>الحد الأقصى:</span> 
                  <span className="max-value">{maxPossibleScore}</span>
                </div>
                <div className="correct-answers">
                  <span>الإجابات الصحيحة:</span> 
                  <span className="correct-value">{correctAnswers} / {questions.length}</span>
                </div>
                <div className="percentage">
                  <span>نسبة النجاح:</span> 
                  <span className="percentage-value">
                    {maxPossibleScore > 0 ? Math.round((score / maxPossibleScore) * 100) : 0}%
                  </span>
                </div>
                <div className="time-taken">
                  <span>الوقت المستغرق:</span> 
                  <span className="time-value">{Math.floor(elapsedTime / 60)}:{(elapsedTime % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>
              <div className="result-actions">
                <button className="play-again-btn" onClick={playAgain}>
                  🔄 العب مرة أخرى
                </button>
                <button className="leaderboard-btn" onClick={() => navigate('/leaderboard')}>
                  🏆 لوحة المتصدرين
                </button>
              </div>
            </div>
          )}

          {gameStarted && !showResult && currentQuestion && (
            <div className="game-screen">
              <Timer
                initialTime={30}
                onTimeOut={handleTimeOut}
                isActive={!isAnswered && !submitting}
                key={currentQuestionIndex}
              />
              <QuestionCard
                question={currentQuestion}
                currentIndex={currentQuestionIndex}
                totalQuestions={questions.length}
                selectedAnswer={selectedAnswer}
                isAnswered={isAnswered}
                onAnswer={handleAnswer}
                lastAnswerResult={lastAnswerResult}
                currentQuestionId={currentQuestion.id}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}