import { useEffect, useState } from "react";
import React from "react";
import "./dashboard.css";
export default function AyahBox() {
  const [ayah, setAyah] = useState(null);
  const [translation, setTranslation] = useState(null);
  const [surahName, setSurahName] = useState("");
  const [ayahNumber, setAyahNumber] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRandomAyah = async () => {
      try {
        setLoading(true);

        // اختيار رقم عشوائي للسورة (1-114)
        const randomSurah = Math.floor(Math.random() * 114) + 1;

        // Get the number of ayah in soura
        const surahRes = await fetch(
          `https://api.alquran.cloud/v1/surah/${randomSurah}`,
        );
        const surahData = await surahRes.json();
        const totalAyahs = surahData.data.numberOfAyahs;

        // اختيار رقم عشوائي للآية
        const randomAyahNum = Math.floor(Math.random() * totalAyahs) + 1;

        // Get Ayah In Arabic
        const ayahRes = await fetch(
          `https://api.alquran.cloud/v1/ayah/${randomSurah}:${randomAyahNum}`,
        );
        const ayahData = await ayahRes.json();

        // Translate To English For Ayah
        const translationRes = await fetch(
          `https://api.alquran.cloud/v1/ayah/${randomSurah}:${randomAyahNum}/en.asad`,
        );
        const translationData = await translationRes.json();

        setAyah(ayahData.data.text);
        setTranslation(translationData.data.text);
        setSurahName(ayahData.data.surah.englishName);
        setAyahNumber(`${randomSurah}:${randomAyahNum}`);
      } catch (err) {
        console.error("Failed to fetch Ayah:", err);
        setAyah("إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ");
        setTranslation("Indeed, this Qur'an guides to what is most upright.");
        setSurahName("Al-Isra");
        setAyahNumber("17:9");
      } finally {
        setLoading(false);
      }
    };

    fetchRandomAyah();
  }, []);

  return (
    <div className="feature-page">
      <div className="ayah-box-card sidebar-card ayah-fade-in">
        <div className="ayah-header ayah-header-animate">
          <h4 style={{ animation: "titleBounce 1s ease-in-out 0.3s both" }}>
            آية اليوم 📖
          </h4>
          <span className="ayah-reference ayah-ref-slide">
            {surahName} {ayahNumber}
          </span>
        </div>

        {loading ? (
          <p style={{ color: "#9fdac8", textAlign: "center" }}>
            جاري تحميل الآية... ✨
          </p>
        ) : (
          <>
            <p className="ayah-text-ar ayah-content-slide">{ayah}</p>

            {/* AYAH NUMBER - QURAN STYLE */}
            <div className="ayah-number-container ayah-number-pop">
              <div className="ayah-number">{ayahNumber.split(":")[1]}</div>
            </div>

            <p className="ayah-text-en ayah-translation-slide">{translation}</p>
            <div className="ayah-footer ayah-footer-fade">
              <p style={{ color: "#7d9b8f", fontSize: "11px", margin: 0 }}>
                🌙 تتحدث يومياً
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
