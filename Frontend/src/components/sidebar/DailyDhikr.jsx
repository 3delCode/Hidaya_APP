import React, { useState, useEffect } from "react";
import "./dashboard.css";
// قائمة الأذكار فقط
const DHIKR_LIST = [
  { text: "سبحان الله وبحمده، سبحان الله العظيم", source: "ذكر عام" },
  { text: "الحمد لله على كل حال", source: "ذكر عام" },
  { text: "اللهم إني أسألك العافية في الدنيا والآخرة", source: "ذكر عام" },
  { text: "لا إله إلا الله، محمد رسول الله", source: "ذكر عام" },
  {
    text: "استغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه",
    source: "ذكر عام",
  },
  {
    text: "اللهم اجعل أحسن أعمالي أخره وأحسن أيامي يوم ألقاك",
    source: "ذكر عام",
  },
  {
    text: "سبحانك اللهم وبحمدك، أشهد أن لا إله إلا أنت، أستغفرك وأتوب إليك",
    source: "ذكر عام",
  },
  {
    text: "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم",
    source: "ذكر عام",
  },
  { text: "اللهم صل وسلم على محمد وآله وصحبه أجمعين", source: "ذكر عام" },
  { text: "يا حي يا قيوم برحمتك استغيث", source: "ذكر عام" },
];

export default function DailyDhikr() {
  const [dhikr, setDhikr] = useState(null);

  useEffect(() => {
    // اختيار ذكر عشوائي جديد مع كل Refresh
    const randomIndex = Math.floor(Math.random() * DHIKR_LIST.length);
    setDhikr(DHIKR_LIST[randomIndex]);
  }, []);

  if (!dhikr) return null;

  return (
    <div className="feature-page">
      <div className="daily-dhikr-card sidebar-card dhikr-fade-in">
        <h4 className="dhikr-title-animate">✨ ذكر اليوم</h4>
        <div style={{ marginBottom: "12px" }} className="badge-slide-in">
          <span
            style={{
              display: "inline-block",
              background: "rgba(26, 188, 156, 0.2)",
              color: "#1abc9c",
              padding: "6px 14px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600",
            }}
          >
            ذكر يومي
          </span>
        </div>
        <div className="dhikr-item dhikr-content-slide">
          <p className="dhikr-text" style={{ borderColor: "#1abc9c" }}>
            {dhikr.text}
          </p>
          <span className="dhikr-source" style={{ color: "#1abc9c" }}>
            {dhikr.source}
          </span>
        </div>
      </div>
    </div>
  );
}
