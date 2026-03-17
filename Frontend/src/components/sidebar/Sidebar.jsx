import React from "react";
import AyahBox from "./AyahBox";
import PrayerTimes from "./PrayerTimes";
import DailyDhikr from "./DailyDhikr";
import DailyHadith from "./DailyHadith";
import DailyWird from "./DailyWird";

export default function Sidebar() {
  return (
    <div className="sidebar-section">
      <AyahBox />
      <DailyDhikr />
      <DailyHadith />
      <DailyWird />
    </div>
  );
}
