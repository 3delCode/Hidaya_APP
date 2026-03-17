import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./Nasheeds.css";

export default function Nasheeds() {
    const navigate = useNavigate();
    const audioRef = useRef(null);
    const progressInterval = useRef(null);
    
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentNasheed, setCurrentNasheed] = useState(0);
    const [volume, setVolume] = useState(0.3);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [progress, setProgress] = useState(0);
    const [durations, setDurations] = useState({});
    const [isLooping, setIsLooping] = useState(false);
    const [isShuffling, setIsShuffling] = useState(false);
    const [shuffleHistory, setShuffleHistory] = useState([]);
    const [currentMode, setCurrentMode] = useState('nasheeds');

    // قائمة الأناشيد
    const nasheedsList = [
    {
      id: 1,
      name: "رمضان جانا",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed1.mp3",
    },
    {
      id: 2,
      name: "مرحب شهر الصوم",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed2.mp3",
    },
    {
      id: 3,
      name: "اهو جه ياولاد",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed3.mp3",
    },
    {
      id: 4,
      name: "هلال رمضان",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed4.mp3",
    },
    {
      id: 5,
      name: "والله بعوده يا رمضان",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed5.mp3",
    },
    {
      id: 6,
      name: "طال ليلي",
      artist: "نشيد",
      url: "/nasheeds/nasheed6.mp3",
    },
    {
      id: 7,
      name: "القول قول الصوارم",
      artist: "نشيد",
      url: "/nasheeds/nasheed7.mp3",
    },
    {
      id: 8,
      name: "انا العبد السقيم من الخطايا",
      artist: "نشيد",
      url: "/nasheeds/nasheed8.mp3",
    },
    {
      id: 9,
      name: "هل لك سر عند الله",
      artist: "نشيد",
      url: "/nasheeds/nasheed9.mp3",
    },
    {
      id: 10,
      name: "مرحب يا هلال",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed10.mp3",
    },
    {
      id: 11,
      name: "قد جاءنا رمضان",
      artist: "أناشيد رمضان",
      url: "/nasheeds/nasheed11.mp3",
    },
    {
      id: 12,
      name: "الي ربي",
      artist: "نشيد",
      url: "/nasheeds/nasheed12.mp3",
    },
    {
      id: 13,
      name: "والله كم كثرت جراحي",
      artist: "نشيد",
      url: "/nasheeds/nasheed13.mp3",
    },
    {
      id: 14,
      name: "زمن جميل كان فيه سمونا",
      artist: "نشيد",
      url: "/nasheeds/nasheed14.mp3",
    },
    {
      id: 15,
      name: "طويل الشوق",
      artist: "نشيد",
      url: "/nasheeds/nasheed15.mp3",
    },
    {
      id: 16,
      name: "يا حلما ايقظ اشواقي",
      artist: "نشيد",
      url: "/nasheeds/nasheed16.mp3",
    },
    {
      id: 17,
      name: "حسبي ربي جل الله",
      artist: "نشيد",
      url: "/nasheeds/nasheed17.mp3",
    },
    {
      id: 18,
      name: "صلو عليه شفيع الامه",
      artist: "نشيد",
      url: "/nasheeds/nasheed18.mp3",
    },
    {
      id: 19,
      name: "ومدحت بيطبة طه",
      artist: "نشيد",
      url: "/nasheeds/nasheed19.mp3",
    },
    {
      id: 20,
      name: "مولاي صلي و سلم ",
      artist: "نشيد",
      url: "/nasheeds/nasheed20.mp3",
    },
    {
      id: 21,
      name: "يا رسول الله",
      artist: "نشيد",
      url: "/nasheeds/nasheed21.mp3",
    },
    {
      id: 22,
      name: "تشوقت روحي",
      artist: "نشيد",
      url: "/nasheeds/nasheed22.mp3",
    },
    {
      id: 23,
      name: "كشوق الليالي",
      artist: "نشيد",
      url: "/nasheeds/nasheed23.mp3",
    },
    {
      id: 24,
      name: "رحلت الي بحار العشق حلمي",
      artist: "نشيد",
      url: "/nasheeds/nasheed24.mp3",
    },
    {
      id: 25,
      name: "ليش الغريب وريب",
      artist: "نشيد",
      url: "/nasheeds/nasheed25.mp3",
    },
    {
      id: 26,
      name: "الفكر يا انسان لو اطلقته",
      artist: "نشيد",
      url: "/nasheeds/nasheed26.mp3",
    },
    {
      id: 27,
      name: "الله يعلم ما نشكو من الالم",
      artist: "نشيد",
      url: "/nasheeds/nasheed27.mp3",
    },
    {
      id: 28,
      name: "في حب في وجد",
      artist: "نشيد",
      url: "/nasheeds/nasheed28.mp3",
    },
    {
      id: 29,
      name: "واحشنا يا رسول الله",
      artist: "نشيد",
      url: "/nasheeds/nasheed29.mp3",
    },
    {
      id: 30,
      name: "اغيب وذو اللطاءف لا يغيب",
      artist: "نشيد",
      url: "/nasheeds/nasheed30.mp3",
    },
    {
      id: 31,
      name: "رضيت بالله ربا",
      artist: "نشيد",
      url: "/nasheeds/nasheed31.mp3",
    },
    {
      id: 32,
      name: "طلع البدر علينا",
      artist: "نشيد",
      url: "/nasheeds/nasheed32.mp3",
    },
  ];

    // قائمة القرآن
    const quranList = [
    {
      id: 1,
      name: "سورة الفاتحة",
      artist: "مشاري العفاسي",
      url: "/quran/الفاتحه.mp3",
    },
    {
      id: 2,
      name: "سورة البقرة",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/البقره.mp3",
    },
    { id: 3, name: "سورة يس", artist: "ماهر المعيقلي", url: "/quran/يس.mp3" },
    {
      id: 4,
      name: "سورة الرحمن",
      artist: "سعد الغامدي",
      url: "/quran/الرحمن.mp3",
    },
    {
      id: 5,
      name: "سورة الملك",
      artist: "عبد الرحمن السديس",
      url: "/quran/الملك.mp3",
    },
    {
      id: 6,
      name: "سورة الكهف",
      artist: "مشاري العفاسي",
      url: "/quran/الكهف.mp3",
    },
    {
      id: 7,
      name: "سورة مريم",
      artist: "ماهر المعيقلي",
      url: "/quran/مريم.mp3",
    },
    {
      id: 8,
      name: "سورة طه",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/طه.mp3",
    },
    {
      id: 9,
      name: "سورة القصص",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/القصص.mp3",
    },
    {
      id: 10,
      name: "سورة ابراهيم",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/ابراهيم.mp3",
    },
    {
      id: 11,
      name: "سورة النجم",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/النجم.mp3",
    },
    {
      id: 12,
      name: "سورة الحجر",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/الحجر.mp3",
    },
    {
      id: 13,
      name: "سورة الانفطار",
      artist: "عبد الباسط عبد الصمد",
      url: "/quran/الانفطار.mp3",
    },
  ];

    const items = currentMode === 'nasheeds' ? nasheedsList : quranList;
    const currentItem = items[currentNasheed];

    // تحميل الحالة المحفوظة
    useEffect(() => {
        const savedState = localStorage.getItem('audioPlayer');
        if (savedState) {
            try {
                const { index, wasPlaying, savedVolume, wasLooping, wasShuffling, mode } = JSON.parse(savedState);
                setCurrentMode(mode || 'nasheeds');
                setCurrentNasheed(index || 0);
                setIsPlaying(wasPlaying || false);
                setVolume(savedVolume || 0.3);
                setIsLooping(wasLooping || false);
                setIsShuffling(wasShuffling || false);
            } catch {
                console.log("لا توجد حالة محفوظة");
            }
        }
    }, []);

    // حفظ الحالة
    useEffect(() => {
        localStorage.setItem('audioPlayer', JSON.stringify({
            index: currentNasheed,
            wasPlaying: isPlaying,
            savedVolume: volume,
            wasLooping: isLooping,
            wasShuffling: isShuffling,
            mode: currentMode
        }));
    }, [currentNasheed, isPlaying, volume, isLooping, isShuffling, currentMode]);

    // تحديث الوقت كل ثانية
    const updateProgress = () => {
        if (audioRef.current) {
            const current = audioRef.current.currentTime;
            const dur = audioRef.current.duration || 0;
            setCurrentTime(current);
            setProgress(dur ? (current / dur) * 100 : 0);
        }
    };

    // بدء/إيقاف متابعة الوقت
    useEffect(() => {
        if (isPlaying) {
            progressInterval.current = setInterval(updateProgress, 1000);
        } else {
            clearInterval(progressInterval.current);
        }
        return () => clearInterval(progressInterval.current);
    }, [isPlaying]);

    // تحميل metadata الملف الحالي
    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            const dur = audioRef.current.duration;
            setDuration(dur);
            setDurations(prev => ({
                ...prev,
                [`${currentMode}-${currentNasheed}`]: dur
            }));
        }
    };

    // التحكم في التشغيل عند تغيير الملف
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
            audioRef.current.loop = isLooping;
            
            if (isPlaying) {
                audioRef.current.play().catch(() => {
                    setIsPlaying(false);
                });
            }
        }
    }, [currentNasheed, currentMode]);

    // تحديث خاصية loop
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.loop = isLooping;
        }
    }, [isLooping]);

    // التحكم في التشغيل عند الضغط على زر التشغيل/الإيقاف
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
            
            if (isPlaying) {
                audioRef.current.play().catch(() => {
                    setIsPlaying(false);
                });
            } else {
                audioRef.current.pause();
            }
        }
    }, [isPlaying, volume]);

    // 🔀 تبديل حالة العشوائية
    const toggleShuffle = () => {
        setIsShuffling(!isShuffling);
        setShuffleHistory([]);
        Swal.fire({
            icon: 'info',
            title: !isShuffling ? '🔀 تشغيل العشوائية' : '⏹️ إيقاف العشوائية',
            timer: 1500,
            showConfirmButton: false
        });
    };

    // تشغيل/إيقاف
    const togglePlay = () => {
        setIsPlaying(!isPlaying);
    };

    // 🔁 تبديل حالة التكرار
    const toggleLoop = () => {
        setIsLooping(!isLooping);
        Swal.fire({
            icon: 'info',
            title: !isLooping ? '🔁 تشغيل التكرار' : '⏹️ إيقاف التكرار',
            timer: 1500,
            showConfirmButton: false
        });
    };

    // التالي
    const nextItem = () => {
        if (isLooping) {
            if (audioRef.current) {
                audioRef.current.currentTime = 0;
                setCurrentTime(0);
                setProgress(0);
                if (isPlaying) {
                    audioRef.current.play();
                }
            }
        } else if (isShuffling) {
            const randomIndex = Math.floor(Math.random() * items.length);
            setCurrentNasheed(randomIndex);
            setCurrentTime(0);
            setProgress(0);
        } else {
            setCurrentNasheed((prev) => (prev + 1) % items.length);
            setCurrentTime(0);
            setProgress(0);
        }
    };

    // السابق
    const prevItem = () => {
        if (isShuffling && shuffleHistory.length > 0) {
            const lastIndex = shuffleHistory[shuffleHistory.length - 1];
            setShuffleHistory(prev => prev.slice(0, -1));
            setCurrentNasheed(lastIndex);
        } else {
            setCurrentNasheed((prev) => (prev - 1 + items.length) % items.length);
        }
        setCurrentTime(0);
        setProgress(0);
    };

    // اختيار عنصر من القائمة
    const selectItem = (index) => {
        if (index === currentNasheed) return;
        setCurrentNasheed(index);
        setCurrentTime(0);
        setProgress(0);
    };

    // تغيير موضع التشغيل
    const handleSeek = (e) => {
        const seekTime = (e.target.value / 100) * duration;
        if (audioRef.current) {
            audioRef.current.currentTime = seekTime;
            setCurrentTime(seekTime);
            setProgress(e.target.value);
        }
    };

    // تبديل المسار بين الأناشيد والقرآن
    const toggleMode = () => {
        const newMode = currentMode === 'nasheeds' ? 'quran' : 'nasheeds';
        setCurrentMode(newMode);
        setCurrentNasheed(0);
        setCurrentTime(0);
        setProgress(0);
        setShuffleHistory([]);
        
        Swal.fire({
            icon: 'success',
            title: newMode === 'nasheeds' ? '🎵 الأناشيد' : '📖 القرآن الكريم',
            text: newMode === 'nasheeds' ? 'تم التبديل إلى الأناشيد' : 'تم التبديل إلى القرآن',
            timer: 1500,
            showConfirmButton: false
        });
    };

    // تنسيق الوقت
    const formatTime = (time) => {
        if (isNaN(time) || !time) return "0:00";
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="nasheeds-page">
            <div className="nasheeds-container">
                {/* الهيدر مع زر التبديل */}
                <div className="nasheeds-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        🔙 رجوع
                    </button>
                    <h1>{currentMode === 'nasheeds' ? '🎵 الأناشيد الإسلامية' : '📖 القرآن الكريم'}</h1>
                    <button className="mode-toggle" onClick={toggleMode}>
                        {currentMode === 'nasheeds' ? '📖 قرآن' : '🎵 أناشيد'}
                    </button>
                </div>

                {/* مشغل الصوت */}
                <audio 
                    key={`${currentMode}-${currentNasheed}`}
                    ref={audioRef} 
                    loop={isLooping}
                    preload="metadata"
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={nextItem}
                >
                    <source src={currentItem.url} type="audio/mpeg" />
                </audio>

                {/* المشغل الرئيسي */}
                <div className="main-player">
                    <div className="player-art">
                        <div className={`music-icon ${isPlaying ? 'playing' : ''}`}>
                            {currentMode === 'nasheeds' ? '🎵' : '📖'}
                        </div>
                    </div>
                    <div className="player-info">
                        <h2>{currentItem.name}</h2>
                        <p>{currentItem.artist}</p>
                    </div>

                    {/* شريط التقدم */}
                    <div className="progress-container">
                        <span className="time-current">{formatTime(currentTime)}</span>
                        <input 
                            type="range" 
                            className="progress-bar"
                            min="0"
                            max="100"
                            value={progress}
                            onChange={handleSeek}
                            step="0.1"
                        />
                        <span className="time-total">{formatTime(duration)}</span>
                    </div>

                    {/* أزرار التحكم */}
                    <div className="player-controls">
                        <button className="control-btn" onClick={prevItem} title="السابق">⏮️</button>
                        
                        <button 
                            className={`control-btn shuffle-btn ${isShuffling ? 'active' : ''}`} 
                            onClick={toggleShuffle}
                            title={isShuffling ? 'إيقاف العشوائية' : 'تشغيل عشوائي'}
                        >
                            🔀
                        </button>
                        
                        <button 
                            className={`control-btn loop-btn ${isLooping ? 'active' : ''}`} 
                            onClick={toggleLoop}
                            title={isLooping ? 'إيقاف التكرار' : 'تكرار'}
                        >
                            🔁
                        </button>
                        
                        <button className={`play-btn ${isPlaying ? 'playing' : ''}`} onClick={togglePlay}>
                            {isPlaying ? '⏸️' : '▶️'}
                        </button>
                        
                        <button className="control-btn" onClick={nextItem} title="التالي">⏭️</button>
                    </div>

                    {/* التحكم في الصوت - تم إصلاحه */}
                    <div className="volume-control">
                        <span className="volume-icon">🔊</span>
                        <input 
                            type="range" 
                            min="0" 
                            max="1" 
                            step="0.01" 
                            value={volume}
                            onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setVolume(val);
                                if (audioRef.current) {
                                    audioRef.current.volume = val;
                                }
                            }}
                            className="volume-slider"
                        />
                        <span className="volume-value">{Math.round(volume * 100)}%</span>
                    </div>
                </div>

                {/* قائمة العناصر */}
                <div className="nasheeds-list">
                    <h3>{currentMode === 'nasheeds' ? '📋 قائمة الأناشيد' : '📋 قائمة السور'}</h3>
                    {items.map((item, index) => {
                        const itemDuration = durations[`${currentMode}-${index}`] ? 
                            formatTime(durations[`${currentMode}-${index}`]) : "--:--";
                        
                        return (
                            <div 
                                key={item.id}
                                className={`nasheed-item ${index === currentNasheed ? 'active' : ''}`}
                                onClick={() => selectItem(index)}
                            >
                                <div className="item-number">{index + 1}</div>
                                <div className="item-info">
                                    <div className="item-name">{item.name}</div>
                                    <div className="item-artist">{item.artist}</div>
                                </div>
                                <div className="item-duration">{itemDuration}</div>
                                {index === currentNasheed && isPlaying && (
                                    <div className="now-playing">🔊</div>
                                )}
                                {index === currentNasheed && isLooping && (
                                    <div className="loop-indicator">🔁</div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}