import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./PrayerTimes.css";

export default function PrayerTimes() {
  const navigate = useNavigate();
  const [prayers, setPrayers] = useState([]);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hijriDate, setHijriDate] = useState(null);
  const [location, setLocation] = useState({
    city: "القاهرة",
    latitude: 30.0444,
    longitude: 31.2357,
    timezone: "Africa/Cairo",
  });
  const [calculationMethod, setCalculationMethod] = useState(5);

  const egyptianCities = [
    { name: "القاهرة", lat: 30.0444, lon: 31.2357 },
    { name: "الإسكندرية", lat: 31.2001, lon: 29.9187 },
    { name: "الجيزة", lat: 30.0131, lon: 31.2089 },
    { name: "شبرا الخيمة", lat: 30.1286, lon: 31.2426 },
    { name: "بورسعيد", lat: 31.2565, lon: 32.2841 },
    { name: "السويس", lat: 29.9668, lon: 32.5498 },
    { name: "الأقصر", lat: 25.6872, lon: 32.6396 },
    { name: "أسوان", lat: 24.0889, lon: 32.8998 },
  ];

  const calculationMethods = [
    { id: 5, name: "الهيئة المصرية" },
    { id: 4, name: "رابطة العالم الإسلامي" },
    { id: 3, name: "أم القرى" },
    { id: 2, name: "كراتشي" },
    { id: 1, name: "جامعة أم القرى" },
  ];

  const getUserLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            setLocation({
              city: "موقعك الحالي",
              latitude,
              longitude,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            });
          } catch {
            console.log("خطأ في تحديد الموقع");
          }
        },
        () => console.log("تم رفض مشاركة الموقع")
      );
    }
  }, []);

  const fetchPrayerTimes = useCallback(async () => {
    try {
      setLoading(true);
      
      const today = new Date();
      const day = today.getDate();
      const month = today.getMonth() + 1;
      const year = today.getFullYear();

      const response = await fetch(
        `https://api.aladhan.com/v1/timings/${day}-${month}-${year}?latitude=${location.latitude}&longitude=${location.longitude}&method=${calculationMethod}&timezonestring=${location.timezone}`
      );

      if (!response.ok) throw new Error();

      const data = await response.json();
      const timings = data.data.timings;
      
      const hijri = data.data.date.hijri;
      setHijriDate({
        day: hijri.day,
        month: hijri.month.ar,
        year: hijri.year
      });

      const formatTime = (time) => {
        const [hours, minutes] = time.split(":").map(Number);
        const hour12 = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
        const period = hours >= 12 ? "م" : "ص";
        return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
      };

      const now = new Date();
      const prayerTimes = [
        { name: "الفجر", time: timings.Fajr, timestamp: getTimestamp(timings.Fajr) },
        { name: "الشروق", time: timings.Sunrise, timestamp: getTimestamp(timings.Sunrise) },
        { name: "الظهر", time: timings.Dhuhr, timestamp: getTimestamp(timings.Dhuhr) },
        { name: "العصر", time: timings.Asr, timestamp: getTimestamp(timings.Asr) },
        { name: "المغرب", time: timings.Maghrib, timestamp: getTimestamp(timings.Maghrib) },
        { name: "العشاء", time: timings.Isha, timestamp: getTimestamp(timings.Isha) },
      ];

      let next = null;
      for (let prayer of prayerTimes) {
        if (prayer.timestamp > now) {
          next = prayer;
          break;
        }
      }

      if (!next) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const fajrTime = getTimestamp(timings.Fajr, tomorrow);
        next = { name: "الفجر", time: timings.Fajr, timestamp: fajrTime };
      }

      setNextPrayer(next);
      setPrayers(prayerTimes.map(p => ({
        name: p.name,
        time: formatTime(p.time)
      })));

    } catch {
      setPrayers([
        { name: "الفجر", time: "5:15 ص" },
        { name: "الشروق", time: "6:45 ص" },
        { name: "الظهر", time: "12:05 م" },
        { name: "العصر", time: "3:30 م" },
        { name: "المغرب", time: "5:45 م" },
        { name: "العشاء", time: "7:00 م" },
      ]);
    } finally {
      setLoading(false);
    }
  }, [location, calculationMethod]);

  const getTimestamp = (timeString, date = new Date()) => {
    const [hours, minutes] = timeString.split(":").map(Number);
    const timestamp = new Date(date);
    timestamp.setHours(hours, minutes, 0, 0);
    return timestamp;
  };

  useEffect(() => {
    if (!nextPrayer) return;

    const calculateRemaining = () => {
      const now = new Date();
      const diff = nextPrayer.timestamp - now;

      if (diff <= 0) {
        fetchPrayerTimes();
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };

    calculateRemaining();
    const timer = setInterval(calculateRemaining, 1000);
    return () => clearInterval(timer);
  }, [nextPrayer, fetchPrayerTimes]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchPrayerTimes();
    const interval = setInterval(fetchPrayerTimes, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchPrayerTimes]);

  useEffect(() => {
    getUserLocation();
  }, [getUserLocation]);

  const handleCityChange = (city) => {
    setLocation({
      ...location,
      city: city.name,
      latitude: city.lat,
      longitude: city.lon
    });
  };

  return (
    <div className="prayer-times-page">
      <div className="prayer-times-container">
        {/* الهيدر */}
        <div className="prayer-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            🔙 رجوع
          </button>
          <h1>🕌 مواقيت الصلاة</h1>
          <div className="current-time">{currentTime.toLocaleTimeString('ar-EG')}</div>
        </div>

        {/* التاريخ */}
        <div className="date-card">
          <div className="gregorian-date">
            {currentTime.toLocaleDateString('ar-EG', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
          {hijriDate && (
            <div className="hijri-date">
              {hijriDate.day} {hijriDate.month} {hijriDate.year} هـ
            </div>
          )}
        </div>

        {/* خيارات التحكم */}
        <div className="prayer-controls">
          <select 
            onChange={(e) => {
              const selected = egyptianCities.find(c => c.name === e.target.value);
              if (selected) handleCityChange(selected);
            }}
            className="prayer-select"
          >
            {egyptianCities.map(city => (
              <option key={city.name} value={city.name}>
                📍 {city.name}
              </option>
            ))}
          </select>

          <select 
            value={calculationMethod}
            onChange={(e) => setCalculationMethod(Number(e.target.value))}
            className="prayer-select"
          >
            {calculationMethods.map(method => (
              <option key={method.id} value={method.id}>
                ⚙️ {method.name}
              </option>
            ))}
          </select>
        </div>

        {/* الصلاة القادمة */}
        {nextPrayer && (
          <div className="next-prayer-card">
            <div className="next-prayer-label">⏰ الصلاة القادمة</div>
            <div className="next-prayer-name">{nextPrayer.name}</div>
            <div className="next-prayer-time">{nextPrayer.time}</div>
            <div className="next-prayer-countdown">{timeRemaining}</div>
          </div>
        )}

        {/* قائمة الصلوات */}
        <div className="prayer-list-card">
          <h3>🕰️ أوقات الصلاة اليوم</h3>
          {loading ? (
            <div className="loading-spinner">جاري التحميل...</div>
          ) : (
            <div className="prayer-items">
              {prayers.map((prayer) => (
                <div key={prayer.name} className="prayer-item">
                  <span className="prayer-name">{prayer.name}</span>
                  <span className="prayer-time">{prayer.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}