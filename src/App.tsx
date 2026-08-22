import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ReportProvider } from './context/ReportContext';
import { AntiTheftProvider } from './context/AntiTheftContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastNotification } from './components/common/ToastNotification';

// Pages
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ReportLostPage } from './pages/ReportLostPage';
import { ReportFoundPage } from './pages/ReportFoundPage';
import { ReportsBrowsePage } from './pages/ReportsBrowsePage';
import { ReportDetailPage } from './pages/ReportDetailPage';
import { MatchesPage } from './pages/MatchesPage';
import { MatchDetailPage } from './pages/MatchDetailPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { MessagesPage } from './pages/MessagesPage';
import { ClaimsPage } from './pages/ClaimsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
// Anti-Theft & Campus Network
import { FriendsPage } from './pages/FriendsPage';
import { LostDevicePage } from './pages/LostDevicePage';
import { RecoveryAlertPage } from './pages/RecoveryAlertPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <ReportProvider>
          <AntiTheftProvider>
            <Router>
              <div className="flex flex-col min-h-screen bg-navy-950 text-slate-100 selection:bg-campus-500 selection:text-white">
                {/* Top Navigation Bar */}
                <Navbar />

                {/* Global Real-Time AI Match Toast Popup */}
                <ToastNotification />

                {/* Main Routed Content */}
                <main className="flex-1">
                  <Routes>
                    {/* Public Core Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/reports" element={<ReportsBrowsePage />} />
                    <Route path="/reports/:id" element={<ReportDetailPage />} />

                    {/* Core Reporting & Matching Workflow */}
                    <Route path="/report/lost" element={<ReportLostPage />} />
                    <Route path="/report/found" element={<ReportFoundPage />} />
                    <Route path="/matches" element={<MatchesPage />} />
                    <Route path="/matches/:id" element={<MatchDetailPage />} />

                    {/* User Dashboard, Notifications, Claims & Chat */}
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                    <Route path="/claims" element={<ClaimsPage />} />
                    <Route path="/messages" element={<MessagesPage />} />
                    <Route path="/messages/:conversationId" element={<MessagesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />

                    {/* Campus Connection & Emergency System */}
                    <Route path="/friends" element={<FriendsPage />} />
                    <Route path="/lost-device" element={<LostDevicePage />} />
                    <Route path="/lost-device/setup" element={<LostDevicePage />} />
                    <Route path="/lost-device/:ownerId" element={<LostDevicePage />} />
                    <Route path="/recovery/:eventId" element={<RecoveryAlertPage />} />

                    {/* Campus Admin Portal */}
                    <Route path="/admin" element={<AdminPage />} />
                    <Route path="/admin/reports" element={<AdminPage />} />
                    <Route path="/admin/matches" element={<AdminPage />} />
                    <Route path="/admin/claims" element={<AdminPage />} />
                    <Route path="/admin/users" element={<AdminPage />} />

                    {/* Catch-all */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>

                {/* Campus Footer */}
                <Footer />
              </div>
            </Router>
          </AntiTheftProvider>
        </ReportProvider>
      </NotificationProvider>
    </AuthProvider>
  );
};
