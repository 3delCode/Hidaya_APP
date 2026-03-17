// src/components/competitions/QuestionCard.jsx
import React from 'react';
import './QuestionCard.css';

export default function QuestionCard({ 
    question, 
    currentIndex, 
    totalQuestions,
    selectedAnswer,
    isAnswered,
    onAnswer,
    lastAnswerResult,
    currentQuestionId
}) {
    // تحويل رقم الإجابة (1-4) إلى حرف (A, B, C, D)
    const getOptionLetter = (index) => {
        return String.fromCharCode(64 + index);
    };

    const getDifficultyColor = (points) => {
        if (points >= 30) return '#e74c3c';
        if (points >= 20) return '#f39c12';
        return '#27ae60';
    };

    const getDifficultyText = (points) => {
        if (points >= 30) return '🔴 صعب';
        if (points >= 20) return '🟡 متوسط';
        return '🟢 سهل';
    };

    // دالة لجلب نص الإجابة الصحيحة
    const getCorrectAnswerText = () => {
        if (!lastAnswerResult?.correctAnswer) return "";
        return question[`option${lastAnswerResult.correctAnswer}`] || "";
    };

    const isCurrentQuestionAnswered = lastAnswerResult?.questionId === currentQuestionId;

    return (
        <div className="competition-question-card">
            <div className="question-header">
                <div className="question-category">
                    <span className="category-badge">📚 القرآن الكريم</span>
                    <span 
                        className="difficulty-badge"
                        style={{ backgroundColor: getDifficultyColor(question.points || 10) }}
                    >
                        {getDifficultyText(question.points || 10)}
                    </span>
                </div>
                <div className="question-counter">
                    السؤال {currentIndex + 1} / {totalQuestions}
                </div>
            </div>

            <div className="question-content">
                <h3 className="question-text">{question.question}</h3>
                
                <div className="options-container">
                    {[1, 2, 3, 4].map((optionNum) => {
                        const optionKey = `option${optionNum}`;
                        const optionText = question[optionKey];
                        
                        if (!optionText) return null;

                        const isCorrect = isAnswered && 
                            isCurrentQuestionAnswered && 
                            lastAnswerResult?.isCorrect === true && 
                            lastAnswerResult?.selectedOption === optionNum;

                        const isWrong = isAnswered && 
                            isCurrentQuestionAnswered && 
                            lastAnswerResult?.isCorrect === false && 
                            lastAnswerResult?.selectedOption === optionNum;

                        const isSelected = selectedAnswer === optionNum;

                        return (
                            <button
                                key={optionNum}
                                className={`option-btn 
                                    ${isSelected ? 'selected' : ''}
                                    ${isCorrect ? 'correct' : ''}
                                    ${isWrong ? 'wrong' : ''}
                                `}
                                onClick={() => onAnswer(optionNum)}
                                disabled={isAnswered}
                            >
                                <span className="option-letter">{getOptionLetter(optionNum)}</span>
                                <span className="option-text">{optionText}</span>
                                {isCorrect && <span className="result-icon">✅</span>}
                                {isWrong && <span className="result-icon">❌</span>}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="question-footer">
                <div className="points-indicator">
                    <span className="points-icon">💰</span>
                    <span className="points-value">{question.points || 10} نقطة</span>
                </div>
                
                {isAnswered && isCurrentQuestionAnswered && (
                    <div className="answer-feedback">
                        {lastAnswerResult?.isCorrect ? (
                            <span className="feedback correct">✅ إجابة صحيحة! أحسنت</span>
                        ) : (
                            <div className="feedback wrong">
                                <div>❌ إجابة خاطئة</div>
                                <div className="correct-answer">
                                    الإجابة الصحيحة: {getCorrectAnswerText()}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}