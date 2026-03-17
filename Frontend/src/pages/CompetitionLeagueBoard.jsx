// src/components/competitions/CompetitionLeagueBoard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './CompetitionLeagueBoard.css';

export default function CompetitionLeagueBoard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCompetition, setSelectedCompetition] = useState('global');
  const [selectedView, setSelectedView] = useState('global'); // 'global', 'friends', 'competition'
  const [competitions, setCompetitions] = useState([]);
  const [competitionLeaderboard, setCompetitionLeaderboard] = useState([]);
  const [friendsLeaderboard, setFriendsLeaderboard] = useState([]);
  const [friendsCompetitionLeaderboard, setFriendsCompetitionLeaderboard] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(false);

  useEffect(() => {
    fetchGlobalLeaderboard();
    fetchCompetitions();
  }, []);

  useEffect(() => {
    if (selectedCompetition !== 'global') {
      fetchCompetitionLeaderboard(selectedCompetition);
      if (selectedView === 'friends') {
        fetchFriendsCompetitionLeaderboard(selectedCompetition);
      }
    } else if (selectedView === 'friends') {
      fetchFriendsGlobalLeaderboard();
    }
  }, [selectedCompetition, selectedView]);

  const fetchGlobalLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await api.getGlobalLeaderboard();
      
      if (response.success) {
        setLeaderboard(response.data || []);
      } else {
        setLeaderboard([]);
        setError("فشل تحميل البيانات");
      }
    } catch (error) {
      console.error("❌ خطأ في جلب المتصدرين:", error);
      setError("فشل تحميل البيانات");
      setLeaderboard([]);
    } finally {
      setLoading(false);
    }
  };

  // 👥 جلب ترتيب الأصدقاء عالمياً
  const fetchFriendsGlobalLeaderboard = async () => {
    if (!user?.id) return;
    
    try {
      setLoadingFriends(true);
      // استخدام API مخصص لترتيب الأصدقاء (سنضيفه لاحقاً)
      const response = await api.getFriendsGlobalLeaderboard?.();
      
      if (response?.success) {
        setFriendsLeaderboard(response.leaderboard || []);
      } else {
        setFriendsLeaderboard([]);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب ترتيب الأصدقاء:", error);
      setFriendsLeaderboard([]);
    } finally {
      setLoadingFriends(false);
    }
  };

  // 👥 جلب ترتيب الأصدقاء في مسابقة محددة
  const fetchFriendsCompetitionLeaderboard = async (competitionId) => {
    if (!user?.id) return;
    
    try {
      setLoadingFriends(true);
      const response = await api.CompetitionsAPI.getFriendsLeaderboard(competitionId);
      
      if (response?.success) {
        setFriendsCompetitionLeaderboard(response.leaderboard || []);
        setFriendsLeaderboard([]);
      } else {
        setFriendsCompetitionLeaderboard([]);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب ترتيب الأصدقاء في المسابقة:", error);
      setFriendsCompetitionLeaderboard([]);
    } finally {
      setLoadingFriends(false);
    }
  };

  const fetchCompetitions = async () => {
    try {
      const response = await api.getCompetitions();
      if (response.success) {
        setCompetitions(response.competitions || []);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب المسابقات:", error);
    }
  };

  const fetchCompetitionLeaderboard = async (competitionId) => {
    try {
      setLoading(true);
      const response = await api.getLeaderboard(competitionId);
      
      if (response.success) {
        setCompetitionLeaderboard(response.data || []);
      } else {
        setCompetitionLeaderboard([]);
      }
    } catch (error) {
      console.error("❌ خطأ في جلب متصدرين المسابقة:", error);
      setCompetitionLeaderboard([]);
    } finally {
      setLoading(false);
    }
  };

  const getMedal = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `${rank}.`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return '';
    }
  };

  // تمييز المستخدم الحالي
  const isCurrentUser = (userId) => {
    return user?.id === userId;
  };

  const isLoading = loading || loadingFriends;

  if (isLoading && leaderboard.length === 0 && competitionLeaderboard.length === 0) {
    return (
      <div className="league-loading">
        <div className="spinner"></div>
        <p>جاري تحميل لوحة المتصدرين...</p>
      </div>
    );
  }

  return (
    <div className="league-board-container">
      <div className="league-header">
        <button className="back-btn" onClick={() => navigate(-1)}>🔙 رجوع</button>
        <h1>🏆 لوحة المتصدرين</h1>
        
        {/* اختيار نوع العرض */}
        <div className="view-selector">
  <button 
    className={`view-btn ${selectedView === 'global' ? 'active' : ''}`}
    onClick={() => setSelectedView('global')}
  >
    <span className="icon">🌍</span>
    <span>عالمي</span>
  </button>
  <button 
    className={`view-btn ${selectedView === 'friends' ? 'active' : ''}`}
    onClick={() => {
      setSelectedView('friends');
      if (selectedCompetition === 'global') {
        fetchFriendsGlobalLeaderboard();
      } else {
        fetchFriendsCompetitionLeaderboard(selectedCompetition);
      }
    }}
  >
    <span className="icon">👥</span>
    <span>الأصدقاء</span>
  </button>
</div>

        {/* اختيار المسابقة (يظهر فقط في العرض العالمي أو الأصدقاء) */}
        {selectedView !== 'competition' && (
          <div className="competition-selector">
            <select 
              value={selectedCompetition} 
              onChange={(e) => setSelectedCompetition(e.target.value)}
              className="competition-select"
            >
              <option value="global">🌍 جميع المسابقات</option>
              {competitions.map(comp => (
                <option key={comp.id} value={comp.id}>
                  {comp.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="league-error">
          <p>❌ {error}</p>
          <button onClick={fetchGlobalLeaderboard}>إعادة المحاولة</button>
        </div>
      )}

      {/* عرض البيانات حسب الاختيار */}
      
      {/* 1️⃣ العرض العالمي - كل المستخدمين */}
      {selectedView === 'global' && selectedCompetition === 'global' && (
        <div className="global-league">
          <h2>🌍 أفضل اللاعبين حول العالم</h2>
          {leaderboard.length > 0 ? (
            <div className="leaderboard-table">
              <div className="leaderboard-header">
                <span>الترتيب</span>
                <span>اللاعب</span>
                <span>المسابقات</span>
                <span>إجمالي النقاط</span>
                <span>أفضل نتيجة</span>
                <span>آخر نشاط</span>
              </div>
              {leaderboard.map((player, index) => (
                <div 
                  key={player.id || index} 
                  className={`leaderboard-row ${isCurrentUser(player.id) ? 'current-user' : ''}`}
                  onClick={() => navigate(`/user-stats/${player.id}`)}
                >
                  <span className="rank">{getMedal(player.rank || index + 1)}</span>
                  <span className="player-info">
                    <div className="player-avatar">
                      {player.photo ? (
                        <img src={player.photo} alt={player.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {player.name?.charAt(0) || '👤'}
                        </div>
                      )}
                    </div>
                    <span className="player-name">
                      {player.name}
                      {isCurrentUser(player.id) && <span className="you-badge">أنت</span>}
                    </span>
                  </span>
                  <span>{player.competitions_played || 0}</span>
                  <span className="score">{player.total_score?.toLocaleString() || 0}</span>
                  <span className="best-score">{player.best_score || 0}</span>
                  <span className="last-active">{formatDate(player.last_played)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">لا توجد بيانات متاحة</p>
          )}
        </div>
      )}

      {/* 2️⃣ عرض الأصدقاء - جميع المسابقات */}
      {selectedView === 'friends' && selectedCompetition === 'global' && (
        <div className="friends-league">
          <h2>👥 ترتيب الأصدقاء</h2>
          {friendsLeaderboard.length > 0 ? (
            <div className="leaderboard-table">
              <div className="leaderboard-header">
                <span>الترتيب</span>
                <span>اللاعب</span>
                <span>المسابقات</span>
                <span>إجمالي النقاط</span>
                <span>أفضل نتيجة</span>
              </div>
              {friendsLeaderboard.map((player, index) => (
                <div 
                  key={player.id} 
                  className={`leaderboard-row ${isCurrentUser(player.id) ? 'current-user' : ''}`}
                  onClick={() => navigate(`/user-stats/${player.id}`)}
                >
                  <span className="rank">{getMedal(player.rank_position || index + 1)}</span>
                  <span className="player-info">
                    <div className="player-avatar">
                      {player.photo ? (
                        <img src={player.photo} alt={player.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {player.name?.charAt(0) || '👤'}
                        </div>
                      )}
                    </div>
                    <span className="player-name">
                      {player.name}
                      {isCurrentUser(player.id) && <span className="you-badge">أنت</span>}
                    </span>
                  </span>
                  <span>{player.competitions_played || 0}</span>
                  <span className="score">{player.total_score || 0}</span>
                  <span className="best-score">{player.best_score || 0}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">
              {user ? 
                "لا يوجد أصدقاء شاركوا في المسابقات بعد" : 
                "سجل دخول لمشاهدة ترتيب أصدقائك"}
            </p>
          )}
        </div>
      )}

      {/* 3️⃣ مسابقة محددة - كل المستخدمين */}
      {selectedView === 'global' && selectedCompetition !== 'global' && (
        <div className="competition-league">
          <h2>📊 نتائج المسابقة</h2>
          {competitionLeaderboard.length > 0 ? (
            <div className="leaderboard-table">
              <div className="leaderboard-header">
                <span>الترتيب</span>
                <span>اللاعب</span>
                <span>النتيجة</span>
                <span>الدقة</span>
                <span>الوقت</span>
              </div>
              {competitionLeaderboard.map((player, index) => (
                <div 
                  key={player.id || index} 
                  className={`leaderboard-row ${isCurrentUser(player.id) ? 'current-user' : ''}`}
                  onClick={() => navigate(`/user-stats/${player.id}`)}
                >
                  <span className="rank">{getMedal(player.rank || index + 1)}</span>
                  <span className="player-info">
                    <div className="player-avatar">
                      {player.photo ? (
                        <img src={player.photo} alt={player.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {player.name?.charAt(0) || '👤'}
                        </div>
                      )}
                    </div>
                    <span className="player-name">
                      {player.name}
                      {isCurrentUser(player.id) && <span className="you-badge">أنت</span>}
                    </span>
                  </span>
                  <span className="score">{player.score || 0}</span>
                  <span className="accuracy">
                    {player.accuracy || 
                     (player.correct_answers && player.total_questions 
                      ? Math.round((player.correct_answers / player.total_questions) * 100) 
                      : 0)}%
                  </span>
                  <span className="time">
                    {player.time_taken ? 
                      `${Math.floor(player.time_taken / 60)}:${(player.time_taken % 60).toString().padStart(2, '0')}` 
                      : '-'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">لا توجد نتائج لهذه المسابقة</p>
          )}
        </div>
      )}

      {/* 4️⃣ مسابقة محددة - الأصدقاء فقط */}
      {selectedView === 'friends' && selectedCompetition !== 'global' && (
        <div className="friends-competition-league">
          <h2>👥 ترتيب الأصدقاء في المسابقة</h2>
          {friendsCompetitionLeaderboard.length > 0 ? (
            <div className="leaderboard-table">
              <div className="leaderboard-header">
                <span>الترتيب</span>
                <span>اللاعب</span>
                <span>النتيجة</span>
                <span>الدقة</span>
                <span>الوقت</span>
              </div>
              {friendsCompetitionLeaderboard.map((player) => (
                <div 
                  key={player.id} 
                  className={`leaderboard-row ${isCurrentUser(player.id) ? 'current-user' : ''}`}
                  onClick={() => navigate(`/user-stats/${player.id}`)}
                >
                  <span className="rank">{getMedal(player.rank_position || player.rank)}</span>
                  <span className="player-info">
                    <div className="player-avatar">
                      {player.photo ? (
                        <img src={player.photo} alt={player.name} />
                      ) : (
                        <div className="avatar-placeholder">
                          {player.name?.charAt(0) || '👤'}
                        </div>
                      )}
                    </div>
                    <span className="player-name">
                      {player.name}
                      {isCurrentUser(player.id) && <span className="you-badge">أنت</span>}
                    </span>
                  </span>
                  <span className="score">{player.score || 0}</span>
                  <span className="accuracy">{player.accuracy || 0}%</span>
                  <span className="time">
                    {player.time_taken ? 
                      `${Math.floor(player.time_taken / 60)}:${(player.time_taken % 60).toString().padStart(2, '0')}` 
                      : '-'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">
              {user ? 
                "لا يوجد أصدقاء شاركوا في هذه المسابقة" : 
                "سجل دخول لمشاهدة ترتيب أصدقائك"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}