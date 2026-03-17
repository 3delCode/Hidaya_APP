// src/layouts/AppLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import MobileMenu from '../components/MobileMenu';
import Sidebar from '../components/sidebar/Sidebar';
import ProfileSidebar from '../components/sidebar/ProfileSidebar';
import './AppLayout.css';

export default function AppLayout() {
  return (
    <div className="app-layout">
      <div className="d-lg-none">
        <MobileMenu />
      </div>

      <div className="container-fluid dashboard-container">
        <div className="row g-4">
          {/* LEFT SIDEBAR */}
          <div className="col-lg-3 col-md-4 dashboard-sidebar order-lg-1 d-none d-lg-block">
            <Sidebar />
          </div>

          {/* MAIN CONTENT */}
          <div className="col-lg-6 col-md-8 dashboard-feed order-lg-2">
            <Outlet />
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="col-lg-3 col-md-4 dashboard-sidebar order-lg-3 d-none d-lg-block">
            <ProfileSidebar />
          </div>
        </div>
      </div>
    </div>
  );
}