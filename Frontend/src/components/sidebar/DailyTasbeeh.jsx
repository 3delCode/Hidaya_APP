import React, { useEffect, useState } from "react";
import "./dashboard.css";
export default function DailyTasbeeh() {
  const presets = [
    { label: "سبحان الله", defaultTarget: 33 },
    { label: "الحمد لله", defaultTarget: 33 },
    { label: "الله أكبر", defaultTarget: 33 },
    { label: "اللهم صلِّ على النبي", defaultTarget: 10 },
    { label: "أستغفر الله", defaultTarget: 100 },
  ];

  const STORAGE_KEY = "dailyTasbeeh";

  const todayKey = () => new Date().toISOString().slice(0, 10);

  // initialize state from localStorage for today's session (avoids setState inside effect)
  const initial = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.date !== todayKey()) return null;
      return data;
    } catch {
      return null;
    }
  })();

  const [phrase, setPhrase] = useState(initial?.phrase ?? presets[0].label);
  const [target, setTarget] = useState(
    initial?.target ?? presets[0].defaultTarget,
  );
  const [count, setCount] = useState(initial?.count ?? 0);
  const [customTarget, setCustomTarget] = useState(0);
  const [sound, setSound] = useState(initial?.sound ?? true);
  const [completedToday, setCompletedToday] = useState(
    initial?.completed ?? false,
  );

  useEffect(() => {
    // persist on change
    const data = {
      date: todayKey(),
      phrase,
      target,
      count,
      sound,
      completed: completedToday,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Failed to save tasbeeh state", e);
    }
  }, [phrase, target, count, sound, completedToday]);

  const tickSound = () => {
    if (!sound) return;
    try {
      const audio = new Audio();
      // short click sound via data URI (very small beep)
      audio.src =
        "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
      audio.play().catch(() => {});
    } catch {
      // ignore
    }
  };

  const increment = (step = 1) => {
    setCount((prev) => {
      const next = prev + step;
      if (next >= target) {
        tickSound();
        setCompletedToday(true);
        return target;
      }
      tickSound();
      return next;
    });
  };

  const decrement = (step = 1) => {
    setCount((prev) => Math.max(0, prev - step));
  };

  const reset = () => {
    setCount(0);
    setCompletedToday(false);
  };

  const applyPreset = (p) => {
    setPhrase(p.label);
    setTarget(p.defaultTarget);
    setCount(0);
    setCompletedToday(false);
  };

  const applyCustomTarget = () => {
    const n = parseInt(customTarget, 10);
    if (!n || n <= 0) {
      alert("أدخل عدد صحيح أكبر من صفر");
      return;
    }
    setTarget(n);
    setCount(0);
    setCompletedToday(false);
  };

  return (
    <div className="feature-page">
      <div
        className="daily-tasbeeh-card sidebar-card wird-fade-in"
        style={{ direction: "rtl", marginBottom: 24, paddingBottom: 20 }}
      >
        <h4 style={{ color: "#1abc9c", marginBottom: 8 }}>🔔 السبحة اليومية</h4>

        <div style={{ marginBottom: 10, fontSize: 13, color: "#cfeee6" }}>
          اختر الذكر والهدف ثم ابدأ بالتسبيح — سيحفظ التقدّم تلقائياً اليوم.
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => applyPreset(p)}
              style={{
                flex: 1,
                padding: "6px",
                background:
                  phrase === p.label
                    ? "linear-gradient(135deg,#1abc9c,#0f8e7d)"
                    : "rgba(15,42,34,0.6)",
                color: phrase === p.label ? "white" : "#aeeadf",
                border: "1px solid rgba(26,188,156,0.12)",
                borderRadius: 6,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {p.label} · {p.defaultTarget}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <input
            type="text"
            placeholder="ذكر مخصص (مثال: سبحان الله)"
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            style={{
              flex: 2,
              padding: 8,
              borderRadius: 6,
              border: "1px solid rgba(26,188,156,0.12)",
              background: "rgba(15,42,34,0.7)",
              color: "#e6fff7",
              fontSize: 13,
              textAlign: "right",
            }}
          />
          <input
            type="number"
            placeholder="هدف (مثال: 33)"
            value={customTarget || ""}
            onChange={(e) => setCustomTarget(e.target.value)}
            style={{
              width: 100,
              padding: 8,
              borderRadius: 6,
              border: "1px solid rgba(26,188,156,0.12)",
              background: "rgba(15,42,34,0.7)",
              color: "#e6fff7",
              fontSize: 13,
              textAlign: "center",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <div
            style={{
              fontSize: 14,
              color: completedToday ? "#ffd6d6" : "#e6fff7",
              fontWeight: 700,
            }}
          >
            {phrase}
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, color: "#1abc9c", fontWeight: 800 }}>
              {count}
            </div>
            <div style={{ fontSize: 12, color: "#9ccfbf" }}>
              {count} / {target}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <button
            onClick={() => increment(1)}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 8,
              background: "linear-gradient(135deg,#1abc9c,#0f8e7d)",
              border: "none",
              color: "white",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            تسبيح +1
          </button>
          <button
            onClick={() => increment(10)}
            style={{
              padding: 10,
              borderRadius: 8,
              background: "#0f8e7d",
              border: "none",
              color: "white",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            +10
          </button>
          <button
            onClick={() => decrement(1)}
            style={{
              padding: 10,
              borderRadius: 8,
              background: "rgba(200,80,80,0.15)",
              border: "1px solid rgba(200,80,80,0.25)",
              color: "#ffd6d6",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            -1
          </button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <button
            onClick={reset}
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 6,
              background: "rgba(15,42,34,0.6)",
              border: "1px solid rgba(26,188,156,0.12)",
              color: "#aeeadf",
              cursor: "pointer",
            }}
          >
            إعادة
          </button>
          <button
            onClick={() => {
              setSound((s) => !s);
            }}
            style={{
              padding: 8,
              borderRadius: 6,
              background: sound ? "#1abc9c" : "rgba(100,100,100,0.2)",
              border: "none",
              color: sound ? "white" : "#aab7b0",
              cursor: "pointer",
            }}
          >
            {sound ? "🔊 صوت" : "🔇 صامت"}
          </button>
        </div>

        <div style={{ fontSize: 12, color: "#9ccfbf" }}>
          {completedToday
            ? "انتهيت من هذا الهدف اليوم ✅"
            : "لم تُنجز الهدف بعد — استمر!"}
        </div>

        {/* زر التعيين داخل إطار البطاقة - مركزي وأسفل المحتوى */}
        <div
          style={{ display: "flex", justifyContent: "center", marginTop: 12 }}
        >
          <button
            onClick={applyCustomTarget}
            style={{
              padding: "10px 18px",
              borderRadius: 999,
              background: "linear-gradient(135deg,#d4af37,#a88c24)",
              border: "none",
              color: "#072",
              boxShadow: "0 6px 18px rgba(13, 94, 76, 0.12)",
              cursor: "pointer",
              fontWeight: 700,
              minWidth: 140,
            }}
          >
            تعيين
          </button>
        </div>
      </div>
    </div>
  );
}
