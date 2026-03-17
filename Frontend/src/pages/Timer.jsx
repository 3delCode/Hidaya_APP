// src/components/competitions/Timer.jsx
import React, { useState, useEffect } from 'react';
import './Timer.css';

export default function Timer({ initialTime, onTimeOut, isActive }) {
    const [timeLeft, setTimeLeft] = useState(initialTime);

    useEffect(() => {
        setTimeLeft(initialTime);
    }, [initialTime]);

    useEffect(() => {
        let interval;
        
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        onTimeOut();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => clearInterval(interval);
    }, [isActive, timeLeft, onTimeOut]);

    const getTimerColor = () => {
        if (timeLeft <= 5) return '#e74c3c';
        if (timeLeft <= 10) return '#f39c12';
        return '#27ae60';
    };

    const getTimerWidth = () => {
        return (timeLeft / initialTime) * 100;
    };

    return (
        <div className="timer-container">
            <div className="timer-display">
                <span className="timer-icon">⏱️</span>
                <span className="timer-time" style={{ color: getTimerColor() }}>
                    {timeLeft} ثانية
                </span>
            </div>
            <div className="timer-progress">
                <div 
                    className="timer-progress-bar"
                    style={{ 
                        width: `${getTimerWidth()}%`,
                        backgroundColor: getTimerColor()
                    }}
                ></div>
            </div>
        </div>
    );
}