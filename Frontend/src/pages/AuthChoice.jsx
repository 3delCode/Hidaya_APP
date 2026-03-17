import "./AuthChoice.css";

export default function AuthChoice({ onChoice }) {
    const handleChoice = (choice) => {
        onChoice(choice);
    };

    return (
        <div className="modal-overlay">
            <div className="auth-choice-modal">
                <h1 className="logo-modal">هِدَايَة</h1>

                <p className="welcome-text">أهلاً بك في تطبيق هداية</p>

                <div className="button-group">
                    <button
                        className="choice-btn new-user"
                        onClick={() => handleChoice("signup")}
                    >
                        <span className="btn-icon">✨</span>
                        <span className="btn-text">مستخدم جديد</span>
                    </button>

                    <button
                        className="choice-btn existing-user"
                        onClick={() => handleChoice("login")}
                    >
                        <span className="btn-icon">👤</span>
                        <span className="btn-text">لدي حساب بالفعل</span>
                    </button>
                </div>

                <p className="modal-footer">
                    اختر ما إذا كنت تريد إنشاء حساب جديد أو تسجيل الدخول
                </p>
            </div>
        </div>
    );
}
