import React, { useState, useEffect } from "react";
import "./dashboard.css";
// قائمة الأحاديث فقط
const HADITH_LIST = [
  {
    text: "من استيقظ من نومه فليستنثر من منخريه فإن الشيطان ينام على الأنف",
    source: "رواه البخاري ومسلم",
  },
  { text: "الكلمة الطيبة صدقة", source: "متفق عليه" },
  {
    text: "من غدا إلى المسجد أو راح أعد الله له نزلاً من الجنة كلما غدا أو راح",
    source: "رواه البخاري",
  },
  {
    text: "من صام رمضان إيماناً واحتساباً غفر له ما تقدم من ذنبه",
    source: "متفق عليه",
  },
  {
    text: "الراحمون يرحمهم الرحمن ارحموا من في الأرض يرحمكم من في السماء",
    source: "رواه الترمذي",
  },
  { text: "خيركم خيركم لأهله وأنا خيركم لأهلي", source: "رواه الترمذي" },
  {
    text: "من سلك طريقاً يلتمس فيه علماً سهل الله له طريقاً إلى الجنة",
    source: "رواه مسلم",
  },
  {
    text: "ما من أيام العمل فيها أفضل من هذه الأيام، قالوا يا رسول الله ولا الجهاد في سبيل الله؟ قال ولا الجهاد في سبيل الله إلا رجل خرج بنفسه وماله فلم يرجع من ذلك بشيء",
    source: "رواه البخاري",
  },
  {
    text: "إن الله تعالى يحب إذا عمل أحدكم عملاً أن يتقنه",
    source: "رواه البيهقي بإسناد حسن",
  },
  { text: "من لم يشكر الناس لم يشكر الله", source: "رواه الترمذي وأحمد" },
  {
    text: "المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف وفي كل خير",
    source: "رواه مسلم",
  },
  { text: "لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه", source: "متفق عليه" },
  {
    text: "من كان يؤمن بالله واليوم الآخر فليكرم ضيفه ومن كان يؤمن بالله واليوم الآخر فليصل رحمه ومن كان يؤمن بالله واليوم الآخر فليقل خيراً أو ليصمت",
    source: "متفق عليه",
  },
  { text: "أحب الأعمال إلى الله أدومها وإن قل", source: "رواه مسلم" },
];

export default function DailyHadith() {
  const [hadith, setHadith] = useState(null);

  useEffect(() => {
    // اختيار حديث عشوائي جديد مع كل Refresh
    const randomIndex = Math.floor(Math.random() * HADITH_LIST.length);
    setHadith(HADITH_LIST[randomIndex]);
  }, []);

  if (!hadith) return null;

  return (
    <div className="feature-page">
      <div className="daily-hadith-card sidebar-card hadith-fade-in">
        <h4 className="hadith-title-animate">📖 حديث اليوم</h4>
        <div
          style={{ marginBottom: "12px" }}
          className="badge-slide-in-delayed"
        >
          <span
            style={{
              display: "inline-block",
              background: "rgba(212, 175, 55, 0.2)",
              color: "#d4af37",
              padding: "6px 14px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600",
            }}
          >
            حديث نبوي شريف
          </span>
        </div>
        <div className="hadith-item hadith-content-slide">
          <p className="hadith-text" style={{ borderColor: "#d4af37" }}>
            {hadith.text}
          </p>
          <span className="hadith-source" style={{ color: "#d4af37" }}>
            {hadith.source}
          </span>
        </div>
      </div>
    </div>
  );
}
