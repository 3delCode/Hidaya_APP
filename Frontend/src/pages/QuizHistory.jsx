import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import './QuizHistory.css';

export default function QuizHistory() {
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        correct: 0,
        wrong: 0,
        points: 0
    });
    const navigate = useNavigate();

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = () => {
        const answers = [];
        let correctCount = 0;
        let wrongCount = 0;

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('answer_')) {
                const date = key.replace('answer_', '');
                
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    
                    let questionText = 'سؤال ديني';
                    const dailyQuestion = localStorage.getItem('dailyQuestion');
                    
                    if (dailyQuestion) {
                        try {
                            const qData = JSON.parse(dailyQuestion);
                            if (qData && qData.question) {
                                questionText = qData.question.question || 'سؤال ديني';
                            }
                        } catch {
                            // تجاهل الخطأ
                        }
                    }

                    answers.push({
                        date: date,
                        selected: data.selected || 0,
                        isCorrect: data.isCorrect || false,
                        question: questionText
                    });

                    if (data.isCorrect) {
                        correctCount++;
                    } else {
                        wrongCount++;
                    }
                } catch {
                    console.log('خطأ في قراءة الإجابة');
                }
            }
        }

        answers.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        setHistory(answers);
        setStats({
            total: answers.length,
            correct: correctCount,
            wrong: wrongCount,
            points: parseInt(localStorage.getItem('quizPoints') || '0')
        });
    };

    const clearHistory = () => {
        Swal.fire({
            title: '🧹 مسح السجل',
            text: 'هل أنت متأكد من حذف كل السجل وإعادة تعيين النقاط؟',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            cancelButtonColor: '#0b3b2c',
            confirmButtonText: 'نعم، احذف الكل',
            cancelButtonText: 'إلغاء',
            background: document.body.classList.contains('dark-mode') ? '#2c3e50' : '#fff',
            color: document.body.classList.contains('dark-mode') ? '#fff' : '#000'
        }).then((result) => {
            if (result.isConfirmed) {
                // حذف كل الإجابات
                const keysToRemove = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('answer_')) {
                        keysToRemove.push(key);
                    }
                }
                
                keysToRemove.forEach(key => {
                    localStorage.removeItem(key);
                });

                // إعادة تعيين النقاط والسلسلة
                localStorage.setItem('quizPoints', '0');
                localStorage.setItem('quizStreak', '0');
                localStorage.removeItem('lastAnswerDate');
                
                // إعادة تحميل التاريخ
                loadHistory();

                Swal.fire({
                    icon: 'success',
                    title: '✅ تم المسح',
                    text: 'تم حذف كل البيانات وإعادة تعيين النقاط',
                    timer: 1500,
                    showConfirmButton: false,
                    background: document.body.classList.contains('dark-mode') ? '#2c3e50' : '#fff',
                    color: document.body.classList.contains('dark-mode') ? '#fff' : '#000'
                });
            }
        });
    };

    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) {
                return dateString;
            }
            return date.toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    return (
        <div className="quiz-history-page">
            <div className="history-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    🔙 رجوع
                </button>
                <h1>📚 سجل الأسئلة</h1>
                {history.length > 0 && (
                    <button className="clear-btn" onClick={clearHistory}>
                        🧹 مسح الكل
                    </button>
                )}
            </div>

            <div className="history-stats">
                <div className="stat-card">
                    <span className="stat-icon">📊</span>
                    <span className="stat-value">{stats.total}</span>
                    <span className="stat-label">إجمالي الأسئلة</span>
                </div>
                <div className="stat-card correct">
                    <span className="stat-icon">✅</span>
                    <span className="stat-value">{stats.correct}</span>
                    <span className="stat-label">صحيحة</span>
                </div>
                <div className="stat-card wrong">
                    <span className="stat-icon">❌</span>
                    <span className="stat-value">{stats.wrong}</span>
                    <span className="stat-label">خاطئة</span>
                </div>
                <div className="stat-card points">
                    <span className="stat-icon">💰</span>
                    <span className="stat-value">{stats.points}</span>
                    <span className="stat-label">النقاط</span>
                </div>
            </div>

            <div className="history-list">
                {history.length === 0 ? (
                    <div className="empty-history">
                        <p>📭</p>
                        <p>لا يوجد أسئلة سابقة</p>
                        <p>ابدأ بالإجابة على سؤال اليوم!</p>
                    </div>
                ) : (
                    history.map((item, index) => (
                        <div key={index} className="history-item">
                            <div className="item-date">
                                {formatDate(item.date)}
                            </div>
                            <div className="item-question">
                                {item.question}
                            </div>
                            <div className="item-points">
                                {item.isCorrect ? '💰 10 نقاط' : '❌ 0 نقاط'}
                            </div>
                            <div className={`item-result ${item.isCorrect ? 'correct' : 'wrong'}`}>
                                {item.isCorrect ? '✅' : '❌'}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {history.length > 0 && (
                <div className="history-total">
                    <p>💰 إجمالي النقاط: {stats.points} نقطة</p>
                </div>
            )}
        </div>
    );
}