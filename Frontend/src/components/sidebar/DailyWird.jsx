import React, { useState, useEffect } from "react";
import "./dashboard.css";
// Aos Animations

export default function DailyWird() {
  const [currentSurahNum, setCurrentSurahNum] = useState(1);
  const [surah, setSurah] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verseCount, setVerseCount] = useState(0);
  const [lastMarkedSurah, setLastMarkedSurah] = useState(null);
  const [lastMarkedAyah, setLastMarkedAyah] = useState(null);
  const [hasBookmark, setHasBookmark] = useState(false);
  const [searchSurah, setSearchSurah] = useState("");
  const [searchAyah, setSearchAyah] = useState("");

  // قائمة أسماء السور العربية
  const surahNames = [
    "الفاتحة",
    "البقرة",
    "آل عمران",
    "النساء",
    "المائدة",
    "الأنعام",
    "الأعراف",
    "الأنفال",
    "التوبة",
    "يونس",
    "هود",
    "يوسف",
    "الرعد",
    "إبراهيم",
    "الحجر",
    "النحل",
    "الإسراء",
    "الكهف",
    "مريم",
    "طه",
    "الأنبياء",
    "الحج",
    "المؤمنون",
    "النور",
    "الفرقان",
    "الشعراء",
    "النمل",
    "القصص",
    "العنكبوت",
    "الروم",
    "لقمان",
    "السجدة",
    "الأحزاب",
    "سبأ",
    "فاطر",
    "يس",
    "الصافات",
    "ص",
    "الزمر",
    "غافر",
    "فصلت",
    "الشورى",
    "الزخرف",
    "الدخان",
    "الجاثية",
    "الأحقاف",
    "محمد",
    "الفتح",
    "الحجرات",
    "ق",
    "الذاريات",
    "الطور",
    "النجم",
    "القمر",
    "الرحمن",
    "الواقعة",
    "الحديد",
    "المجادلة",
    "الحشر",
    "الممتحنة",
    "الصف",
    "الجمعة",
    "المنافقون",
    "التغابن",
    "الطلاق",
    "التحريم",
    "الملك",
    "القلم",
    "الحاقة",
    "المعارج",
    "نوح",
    "الجن",
    "المزمل",
    "المدثر",
    "القيامة",
    "الإنسان",
    "المرسلات",
    "النبأ",
    "النازعات",
    "عبس",
    "التكوير",
    "الإنفطار",
    "المطففين",
    "الانشقاق",
    "البروج",
    "الطارق",
    "الأعلى",
    "الغاشية",
    "الفجر",
    "البلد",
    "الشمس",
    "الليل",
    "الضحى",
    "الشرح",
    "التين",
    "العلق",
    "القدر",
    "البينة",
    "الزلزلة",
    "العاديات",
    "القارعة",
    "التكاثر",
    "العصر",
    "الهمزة",
    "الفيل",
    "قريش",
    "الماعون",
    "الكوثر",
    "الكافرون",
    "النصر",
    "المسد",
    "الاخلاص",
    "الفلق",
    "الناس",
  ];

  const fetchSurah = async (surahNum) => {
    try {
      setLoading(true);

      // جلب السورة كاملة
      const surahRes = await fetch(
        `https://api.alquran.cloud/v1/surah/${surahNum}`,
      );
      const surahData = await surahRes.json();

      setSurah(surahData.data.ayahs);
      setVerseCount(surahData.data.numberOfAyahs);
      setCurrentSurahNum(surahNum);
    } catch (err) {
      console.error("Error fetching Surah:", err);
    } finally {
      setLoading(false);
    }
  };

  // حفظ العلامة المرجعية
  const saveBookmark = () => {
    const bookmark = {
      surahNum: currentSurahNum,
      surahName: surahNames[currentSurahNum - 1],
      ayahNum: verseCount,
      timestamp: new Date().toLocaleDateString("ar-EG"),
    };
    localStorage.setItem("wirdBookmark", JSON.stringify(bookmark));
    setLastMarkedSurah(bookmark.surahNum);
    setLastMarkedAyah(bookmark.ayahNum);
    setHasBookmark(true);
  };

  // تحميل العلامة المرجعية
  const loadBookmark = () => {
    const saved = localStorage.getItem("wirdBookmark");
    if (saved) {
      const bookmark = JSON.parse(saved);
      setLastMarkedSurah(bookmark.surahNum);
      setLastMarkedAyah(bookmark.ayahNum);
      setHasBookmark(true);
      return bookmark;
    }
    return null;
  };

  // حذف العلامة المرجعية
  const deleteBookmark = () => {
    localStorage.removeItem("wirdBookmark");
    setLastMarkedSurah(null);
    setLastMarkedAyah(null);
    setHasBookmark(false);
  };

  // البحث عن رقم السورة من الاسم
  const findSurahByName = (name) => {
    const trimmedName = name.trim();

    // البحث عن تطابق تام أولاً
    let index = surahNames.findIndex((surah) => surah === trimmedName);
    if (index !== -1) return index + 1;

    // إذا لم يكن هناك تطابق تام، ابحث عن تطابق جزئي
    // لكن تأكد من أنه ليس تطابقاً جزئياً لأسماء أخرى
    const matches = surahNames.filter(
      (surah) => surah.includes(trimmedName) || trimmedName.includes(surah),
    );

    if (matches.length === 1) {
      return surahNames.indexOf(matches[0]) + 1;
    } else if (matches.length > 1) {
      // إذا كان هناك عدة نتائج، اختر الأقرب (الأطول تطابقاً)
      const bestMatch = matches.reduce((best, current) =>
        current.length <= best.length ? current : best,
      );
      return surahNames.indexOf(bestMatch) + 1;
    }

    return null;
  };

  // وضع علامة على آية محددة
  const bookmarkCustomAyah = () => {
    const surahNum = findSurahByName(searchSurah);
    const ayahNum = parseInt(searchAyah, 10);

    if (!surahNum) {
      alert("لم يتم العثور على السورة. تأكد من اسم السورة!");
      return;
    }

    if (isNaN(ayahNum) || ayahNum <= 0) {
      alert("أدخل رقم آية صحيح!");
      return;
    }

    const bookmark = {
      surahNum: surahNum,
      surahName: surahNames[surahNum - 1],
      ayahNum: ayahNum,
      timestamp: new Date().toLocaleDateString("ar-EG"),
    };

    localStorage.setItem("wirdBookmark", JSON.stringify(bookmark));
    setLastMarkedSurah(surahNum);
    setLastMarkedAyah(ayahNum);
    setHasBookmark(true);
    setSearchSurah("");
    setSearchAyah("");
    fetchSurah(surahNum);
  };

  const handlePrevious = () => {
    if (currentSurahNum > 1) {
      fetchSurah(currentSurahNum - 1);
    }
  };

  const handleNext = () => {
    if (currentSurahNum < 114) {
      fetchSurah(currentSurahNum + 1);
    }
  };

  // تحميل السورة الأولى (الفاتحة) عند فتح الصفحة أو تحميل من آخر علامة
  useEffect(() => {
    const savedBookmark = loadBookmark();
    if (savedBookmark) {
      fetchSurah(savedBookmark.surahNum);
    } else {
      fetchSurah(1);
    }
  }, []);

  return (
    <div className="feature-page daily-wird-page">
      <div className="daily-wird-card sidebar-card wird-fade-in .feature-page">
        <h4 className="wird-title-animate">📚 الورد اليومي</h4>

        {/* البحث عن سورة وآية محددة */}
        <div
          style={{
            background: "rgba(26, 188, 156, 0.1)",
            border: "1px solid rgba(26, 188, 156, 0.3)",
            borderRadius: "6px",
            padding: "10px",
            marginBottom: "12px",
            direction: "rtl",
          }}
        >
          <div
            style={{
              color: "#1abc9c",
              fontSize: "11px",
              fontWeight: "600",
              marginBottom: "8px",
            }}
          >
            🔍 البحث عن آية محددة
          </div>

          <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
            <input
              type="text"
              placeholder="اسم السورة"
              value={searchSurah}
              onChange={(e) => setSearchSurah(e.target.value)}
              style={{
                flex: 1,
                padding: "6px",
                background: "rgba(15, 42, 34, 0.8)",
                border: "1px solid rgba(26, 188, 156, 0.5)",
                color: "#1abc9c",
                borderRadius: "4px",
                fontSize: "11px",
                textAlign: "right",
                fontFamily: "Cairo, sans-serif",
              }}
            />
            <input
              type="number"
              placeholder="رقم الآية"
              value={searchAyah}
              onChange={(e) => setSearchAyah(e.target.value)}
              min="1"
              style={{
                width: "60px",
                padding: "6px",
                background: "rgba(15, 42, 34, 0.8)",
                border: "1px solid rgba(26, 188, 156, 0.5)",
                color: "#1abc9c",
                borderRadius: "4px",
                fontSize: "11px",
                textAlign: "center",
                fontFamily: "Cairo, sans-serif",
              }}
            />
          </div>

          <button
            onClick={bookmarkCustomAyah}
            disabled={!searchSurah || !searchAyah || loading}
            style={{
              width: "100%",
              padding: "6px",
              background:
                searchSurah && searchAyah
                  ? "linear-gradient(135deg, #1abc9c 0%, #0f8e7d 100%)"
                  : "rgba(26, 188, 156, 0.2)",
              border: "none",
              color: searchSurah && searchAyah ? "white" : "#7d9b8f",
              borderRadius: "4px",
              fontSize: "11px",
              fontWeight: "600",
              cursor: searchSurah && searchAyah ? "pointer" : "not-allowed",
              transition: "all 0.3s ease",
              opacity: searchSurah && searchAyah ? 1 : 0.5,
            }}
          >
            🔖 وضع علامة على هذه الآية
          </button>
        </div>

        {/* أزرار الملاحة بين السور */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "12px",
            alignItems: "center",
          }}
        >
          <button
            onClick={handlePrevious}
            disabled={currentSurahNum === 1 || loading}
            className="wird-nav-button"
            style={{
              flex: 1,
              padding: "8px",
              background:
                currentSurahNum === 1
                  ? "rgba(26, 188, 156, 0.2)"
                  : "linear-gradient(135deg, #1abc9c 0%, #0f8e7d 100%)",
              border: "none",
              color: currentSurahNum === 1 ? "#7d9b8f" : "white",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: "600",
              cursor: currentSurahNum === 1 ? "not-allowed" : "pointer",
              opacity: currentSurahNum === 1 ? 0.5 : 1,
              transition: "all 0.3s ease",
            }}
          >
            ← السابقة
          </button>

          <div
            style={{
              flex: 1,
              textAlign: "center",
              color: "#1abc9c",
              fontWeight: "600",
              fontSize: "12px",
            }}
          >
            {currentSurahNum}/114
          </div>

          <button
            onClick={handleNext}
            disabled={currentSurahNum === 114 || loading}
            className="wird-nav-button"
            style={{
              flex: 1,
              padding: "8px",
              background:
                currentSurahNum === 114
                  ? "rgba(26, 188, 156, 0.2)"
                  : "linear-gradient(135deg, #1abc9c 0%, #0f8e7d 100%)",
              border: "none",
              color: currentSurahNum === 114 ? "#7d9b8f" : "white",
              borderRadius: "6px",
              fontSize: "12px",
              fontWeight: "600",
              cursor: currentSurahNum === 114 ? "not-allowed" : "pointer",
              opacity: currentSurahNum === 114 ? 0.5 : 1,
              transition: "all 0.3s ease",
            }}
          >
            التالية →
          </button>
        </div>

        {/* عرض العلامة المرجعية المحفوظة */}
        {hasBookmark && lastMarkedSurah && (
          <div
            style={{
              background: "rgba(212, 175, 55, 0.1)",
              border: "1px solid #d4af37",
              borderRadius: "6px",
              padding: "10px",
              marginBottom: "12px",
              direction: "rtl",
              textAlign: "right",
            }}
          >
            <div
              style={{
                color: "#d4af37",
                fontSize: "12px",
                fontWeight: "600",
                marginBottom: "6px",
              }}
            >
              📍 علامة مرجعية محفوظة
            </div>
            <div
              style={{
                color: "#a88c24",
                fontSize: "11px",
                marginBottom: "8px",
              }}
            >
              سورة {surahNames[lastMarkedSurah - 1]} • الآية {lastMarkedAyah}
            </div>
            <button
              onClick={() => fetchSurah(lastMarkedSurah)}
              style={{
                width: "100%",
                padding: "6px",
                background: "linear-gradient(135deg, #d4af37 0%, #a88c24 100%)",
                border: "none",
                color: "#0f2a22",
                borderRadius: "4px",
                fontSize: "11px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
            >
              ← العودة إلى العلامة
            </button>
          </div>
        )}

        {/* زر بدء الورد */}
        <button
          onClick={() => (currentSurahNum === 0 ? fetchSurah(1) : null)}
          disabled={loading || surah}
          className="wird-button button-hover-effect"
          style={{
            width: "100%",
            padding: "10px",
            background: surah
              ? "rgba(26, 188, 156, 0.2)"
              : "linear-gradient(135deg, #1abc9c 0%, #0f8e7d 100%)",
            border: "none",
            color: surah ? "#7d9b8f" : "white",
            borderRadius: "6px",
            fontSize: "13px",
            fontWeight: "600",
            cursor: surah ? "default" : "pointer",
            marginBottom: "12px",
            transition: "all 0.3s ease",
            opacity: surah ? 0.7 : 1,
          }}
        >
          {surah ? "جاري القراءة..." : "🎯 ابدأ الورد من الفاتحة"}
        </button>

        {surah && (
          <>
            <div className="wird-header wird-header-animate">
              <h5
                style={{
                  color: "#1abc9c",
                  marginBottom: "8px",
                  fontSize: "16px",
                }}
              >
                📖 سورة {surahNames[currentSurahNum - 1]}
              </h5>
              <p style={{ color: "#7d9b8f", fontSize: "12px", margin: 0 }}>
                عدد الآيات: {verseCount}
              </p>
            </div>

            <div
              className="wird-content wird-content-animate"
              style={{
                maxHeight: "400px",
                overflowY: "auto",
                paddingRight: "8px",
                direction: "rtl",
              }}
            >
              {surah.map((ayah, index) => {
                const isMarked =
                  lastMarkedSurah === currentSurahNum &&
                  lastMarkedAyah === ayah.numberInSurah;

                return (
                  <div
                    key={index}
                    className="wird-ayah wird-ayah-stagger"
                    style={{
                      marginBottom: "16px",
                      paddingBottom: "12px",
                      paddingRight: "12px",
                      borderBottom: isMarked
                        ? "2px solid #ff4444"
                        : "1px solid rgba(26, 188, 156, 0.1)",
                      background: isMarked
                        ? "rgba(255, 68, 68, 0.1)"
                        : "transparent",
                      borderRadius: "4px",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <p
                      style={{
                        color: isMarked ? "#ff6b6b" : "#e0e0e0",
                        fontSize: "14px",
                        lineHeight: "1.8",
                        fontFamily: "'Scheherazade New', serif",
                        marginBottom: "8px",
                        fontWeight: isMarked ? "600" : "normal",
                      }}
                    >
                      {isMarked && "🔖 "}
                      {ayah.text}
                    </p>
                    <span
                      style={{
                        display: "inline-block",
                        background: isMarked
                          ? "linear-gradient(135deg, #ff6b6b 0%, #ff4444 100%)"
                          : "rgba(26, 188, 156, 0.15)",
                        color: isMarked ? "white" : "#1abc9c",
                        padding: "4px 10px",
                        borderRadius: "12px",
                        fontSize: "11px",
                        fontWeight: "600",
                      }}
                    >
                      الآية {ayah.numberInSurah}
                      {isMarked && " - مرجعية"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* أزرار حفظ/حذف العلامة المرجعية */}
            <div
              style={{
                display: "flex",
                gap: "8px",
                marginTop: "12px",
                direction: "rtl",
              }}
            >
              <button
                onClick={saveBookmark}
                style={{
                  flex: 1,
                  padding: "8px",
                  background:
                    "linear-gradient(135deg, #d4af37 0%, #a88c24 100%)",
                  border: "none",
                  color: "#0f2a22",
                  borderRadius: "4px",
                  fontSize: "11px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
                onMouseOver={(e) =>
                  (e.target.style.transform = "translateY(-2px)")
                }
                onMouseOut={(e) => (e.target.style.transform = "translateY(0)")}
              >
                🔖 وضع علامة
              </button>
              {hasBookmark && (
                <button
                  onClick={deleteBookmark}
                  style={{
                    flex: 1,
                    padding: "8px",
                    background: "rgba(200, 100, 100, 0.3)",
                    border: "1px solid rgba(200, 100, 100, 0.5)",
                    color: "#d97777",
                    borderRadius: "4px",
                    fontSize: "11px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseOver={(e) =>
                    (e.target.style.background = "rgba(200, 100, 100, 0.5)")
                  }
                  onMouseOut={(e) =>
                    (e.target.style.background = "rgba(200, 100, 100, 0.3)")
                  }
                >
                  🗑️ حذف العلامة
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
