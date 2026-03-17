import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DarkModeProvider } from "./context/DarkModeContext";
import { AuthProvider } from "./context/AuthContext";
import { UserStatsProvider } from "./context/UserStatsContext"; // ✅ إضافة
import { PostsProvider } from "./context/PostContext";
import MobileMenu from "./components/MobileMenu";
import ProtectedRoute from "./components/ProtectedRoute";

// استيراد الصفحات الرئيسية
import SignUp from "./pages/Signup";
import Login from "./pages/Login";
import Application from "./components/Application";
import Profile from "./pages/Profile";
import QuizHistory from "./pages/QuizHistory";
import CompetitionLeagueBoard from "./pages/CompetitionLeagueBoard";
import UserStats from "./pages/UserStats";
import ForgotPassword from "./pages/ForgotPassword";
import Posts from "./components/posts/Posts";
import LessonsPage from "./pages/LessonsPage";
import FavoritesPage from "./pages/FavoritesPage";

// استيراد ميزات السايدبار
import AyahBox from "./components/sidebar/AyahBox";
import DailyDhikr from "./components/sidebar/DailyDhikr";
import DailyHadith from "./components/sidebar/DailyHadith";
import DailyWird from "./components/sidebar/DailyWird";
import PrayerTimes from "./components/sidebar/PrayerTimes";
import DailyTasbeeh from "./components/sidebar/DailyTasbeeh";
import IslamicCalendar from "./pages/IslamicCalendar";
import Competitions from "./pages/Competitions";
import AdminDashboard from "./pages/AdminDashboard";
import Friends from "./pages/Friends";
import NotFound from "./pages/NotFound";
import FriendSearch from "./pages/FriendSearch";
import Nasheeds from "./pages/Nasheeds";
import Contact from "./pages/Contact";
import LessonDetailsPage from "./pages/LessonDetailsPage";
import SavedPostsPage from './pages/SavedPostsPage';

// استيراد ملفات CSS
import "./index.css";
import LandingPage from "./pages/LandingPage";

function App() {
  return (
    <DarkModeProvider>
      <AuthProvider>
        <UserStatsProvider>  {/* ✅ أضف UserStatsProvider هنا */}
          <PostsProvider>      {/* ✅ PostsProvider يعتمد على UserStatsProvider */}
            <MobileMenu />
            <Routes>
              {/* ===== الصفحات العامة ===== */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* ===== الصفحات المحمية ===== */}
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <Application />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route path="/saved" element={
  <ProtectedRoute>
    <SavedPostsPage />
  </ProtectedRoute>
} />
              <Route
                path="/quiz-history"
                element={
                  <ProtectedRoute>
                    <QuizHistory />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/posts"
                element={
                  <ProtectedRoute>
                    <Posts />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ayah"
                element={
                  <ProtectedRoute>
                    <AyahBox />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dhikr"
                element={
                  <ProtectedRoute>
                    <DailyDhikr />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/hadith"
                element={
                  <ProtectedRoute>
                    <DailyHadith />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/wird"
                element={
                  <ProtectedRoute>
                    <DailyWird />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/prayer-times"
                element={
                  <ProtectedRoute>
                    <PrayerTimes />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/tasbeeh"
                element={
                  <ProtectedRoute>
                    <DailyTasbeeh />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/competitions"
                element={
                  <ProtectedRoute>
                    <Competitions />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/contact-us"
                element={
                  <ProtectedRoute>
                    <Contact />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/islamic-calendar"
                element={
                  <ProtectedRoute>
                    <IslamicCalendar />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/nasheeds"
                element={
                  <ProtectedRoute>
                    <Nasheeds />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/lessons"
                element={
                  <ProtectedRoute>
                    <LessonsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/lessons/:id"
                element={
                  <ProtectedRoute>
                    <LessonDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/lessons/favorites"
                element={
                  <ProtectedRoute>
                    <FavoritesPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/friends"
                element={
                  <ProtectedRoute>
                    <Friends />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/search-friends"
                element={
                  <ProtectedRoute>
                    <FriendSearch />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/leaderboard"
                element={
                  <ProtectedRoute>
                    <CompetitionLeagueBoard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/user-stats/:userId"
                element={
                  <ProtectedRoute>
                    <UserStats />
                  </ProtectedRoute>
                }
              />
              {/* ===== مسار 404 ===== */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PostsProvider>
        </UserStatsProvider>  {/* ✅ إغلاق UserStatsProvider */}
      </AuthProvider>
    </DarkModeProvider>
  );
}

export default App;