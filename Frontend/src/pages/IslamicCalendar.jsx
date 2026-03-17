import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './IslamicCalendar.css';

export default function IslamicCalendar() {
    const navigate = useNavigate();
    const [hijriDate, setHijriDate] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [isLoading, setIsLoading] = useState(true);

    // قائمة الأشهر الهجرية
    const hijriMonths = [
        'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
        'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان',
        'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
    ];

    // المناسبات الإسلامية
    const islamicEvents = [
        { month: 0, day: 1, name: 'رأس السنة الهجرية' },
        { month: 0, day: 10, name: 'يوم عاشوراء' },
        { month: 2, day: 12, name: 'المولد النبوي الشريف' },
        { month: 6, day: 27, name: 'الإسراء والمعراج' },
        { month: 7, day: 15, name: 'ليلة النصف من شعبان' },
        { month: 8, day: 1, name: 'أول رمضان' },
        { month: 8, day: 27, name: 'ليلة القدر' },
        { month: 9, day: 1, name: 'أول شوال - عيد الفطر' },
        { month: 11, day: 10, name: 'عيد الأضحى' },
        { month: 11, day: 9, name: 'يوم عرفة' },
    ];

    // جلب التاريخ الهجري
    useEffect(() => {
        fetchHijriDate();
    }, []);

    const fetchHijriDate = async () => {
        setIsLoading(true);
        try {
            const today = new Date();
            const response = await fetch(
                `https://api.aladhan.com/v1/gToH/${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`
            );
            const data = await response.json();
            if (data.code === 200) {
                setHijriDate(data.data.hijri);
            }
        } catch {
            console.log('خطأ في جلب التاريخ الهجري');
        } finally {
            setIsLoading(false);
        }
    };

    // أيام الشهر
    const getDaysInMonth = (year, month) => {
        return new Date(year, month + 1, 0).getDate();
    };

    // أول يوم في الشهر
    const getFirstDayOfMonth = (year, month) => {
        return new Date(year, month, 1).getDay();
    };

    // التحقق مما إذا كان اليوم مناسبة
    const getEventForDay = (day) => {
        const event = islamicEvents.find(
            e => e.month === selectedMonth && e.day === day
        );
        return event ? event.name : null;
    };

    // التحقق مما إذا كان اليوم هو عطلة (الجمعة)
    const isFriday = (year, month, day) => {
        return new Date(year, month, day).getDay() === 5;
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
        const firstDay = getFirstDayOfMonth(selectedYear, selectedMonth);
        const today = new Date();
        const days = [];

        // أيام فارغة قبل أول الشهر
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
        }

        // أيام الشهر
        for (let day = 1; day <= daysInMonth; day++) {
            const event = getEventForDay(day);
            const isToday = 
                day === today.getDate() && 
                selectedMonth === today.getMonth() && 
                selectedYear === today.getFullYear();
            
            const isHoliday = isFriday(selectedYear, selectedMonth, day);

            days.push(
                <div 
                    key={day} 
                    className={`calendar-day 
                        ${isToday ? 'today' : ''} 
                        ${event ? 'has-event' : ''}
                        ${isHoliday ? 'holiday' : ''}
                    `}
                >
                    <span className="day-number">{day}</span>
                    {event && <span className="event-name">{event}</span>}
                    {isHoliday && !event && <span className="holiday-name">الجمعة</span>}
                </div>
            );
        }

        return days;
    };

    const months = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];

    return (
        <div className="calendar-page">
            <div className="calendar-container">
                <div className="calendar-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        🔙 رجوع
                    </button>
                    <h1>📅 التقويم الهجري</h1>
                </div>

                {/* التاريخ الحالي */}
                <div className="current-date-card">
                    <div className="date-row">
                        <span className="label">التاريخ الميلادي:</span>
                        <span className="value">
                            {new Date().toLocaleDateString('ar-EG', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </span>
                    </div>
                    {hijriDate && !isLoading && (
                        <div className="date-row hijri">
                            <span className="label">التاريخ الهجري:</span>
                            <span className="value">
                                {hijriDate.day} {hijriDate.month.ar} {hijriDate.year}
                            </span>
                        </div>
                    )}
                </div>

                {/* عناصر التحكم */}
                <div className="calendar-controls">
                    <select 
                        value={selectedMonth} 
                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                        className="month-select"
                    >
                        {months.map((month, index) => (
                            <option key={index} value={index}>{month}</option>
                        ))}
                    </select>

                    <select 
                        value={selectedYear} 
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="year-select"
                    >
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>

                {/* أيام الأسبوع */}
                <div className="week-days">
                    <div className="week-day">الأحد</div>
                    <div className="week-day">الإثنين</div>
                    <div className="week-day">الثلاثاء</div>
                    <div className="week-day">الأربعاء</div>
                    <div className="week-day">الخميس</div>
                    <div className="week-day friday">الجمعة</div>
                    <div className="week-day">السبت</div>
                </div>

                {/* التقويم */}
                <div className="calendar-grid">
                    {renderCalendar()}
                </div>

                {/* قائمة المناسبات */}
                <div className="events-section">
                    <h3>📌 المناسبات الإسلامية</h3>
                    <div className="events-list">
                        {islamicEvents.map((event, index) => (
                            <div key={index} className="event-item">
                                <span className="event-month">{hijriMonths[event.month]}</span>
                                <span className="event-day">{event.day}</span>
                                <span className="event-name">{event.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}