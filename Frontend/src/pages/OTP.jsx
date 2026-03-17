import { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function OTP() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();

  const verifyOTP = () => {
    if (otp !== "1234") {
      return Swal.fire("رمز التحقق غير صحيح ❌");
    }

    const user = JSON.parse(localStorage.getItem("pendingUser"));

    localStorage.setItem(
      "user",
      JSON.stringify({
        ...user,
        id: Date.now(),
        createdAt: new Date()
      })
    );

    localStorage.removeItem("pendingUser");

    Swal.fire("تم إنشاء الحساب بنجاح 🎉");
    navigate("/dashboard");
  };

  return (
    <div className="otp-page">
      <div className="otp-card">
        <h2>تأكيد رقم الهاتف</h2>

        <input
          placeholder="رمز التحقق"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        <button onClick={verifyOTP}>تأكيد</button>
      </div>
    </div>
  );
}
