import Sidebar from "./sidebar/Sidebar";
import ProfileSidebar from "./sidebar/ProfileSidebar";
import { useState , useRef , useEffect} from "react";
import Feed from "./Feed";
import MobileMenu from "./MobileMenu";

export default function Dashboard() {
  const [showDivider, setShowDivider] = useState(true);
  const lastScrollY = useRef(0);
  useEffect(() => {
      const handleScroll = () => {
        const currentScrollY = window.scrollY;
  
        if (currentScrollY > lastScrollY.current) {
          // Scrolling Down - إخفاء الخط
          setShowDivider(false);
        } else {
          // Scrolling Up - إظهار الخط
          setShowDivider(true);
        }
  
        lastScrollY.current = currentScrollY;
      };
  
      window.addEventListener("scroll", handleScroll, { passive: true });
  
      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }, []);

  return (
    <div className="dashboard-page">
      <div className="islamic-pattern-dashboard"></div>
      {/* Mobile Menu - Always visible on mobile */}
      <div className="d-lg-none">
        <MobileMenu />
      </div>

      <div className="container-fluid dashboard-container">
        <div className="row g-4">
          {/* LEFT SIDEBAR - Desktop Only */}
          <div className="col-lg-3 col-md-4 dashboard-sidebar order-lg-1 d-none d-lg-block">
            <Sidebar />
          </div>

          {/* FEED + POSTS - وسط */}
          <div className="col-lg-6 col-md-8 dashboard-feed order-lg-2">
            {/* ✅ هنا الـ Feed هيحتوي على المنشورات */}
            <Feed />
            <div
              className={`post-divider ${showDivider ? "visible" : "hidden"}`}
            ></div>
          </div>

          {/* RIGHT SIDEBAR - Desktop Only */}
          <div className="col-lg-3 col-md-4 dashboard-sidebar order-lg-3 d-none d-lg-block">
            <ProfileSidebar />
          </div>
        </div>
      </div>
    </div>
  );
}
