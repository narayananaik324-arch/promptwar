import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  PlusCircle,
  Shield,
  MessageSquare,
  Sparkles,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Menu,
  X,
  FileText,
  Bot,
  Layers,
  Award,
  Users,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useAntiTheft } from '../../context/AntiTheftContext';
import { DEMO_USERS } from '../../lib/mockData';

export const Navbar: React.FC = () => {
  const { currentUser, role, isAdmin, logout, switchDemoUser } = useAuth();
  const { unreadCount, notifications, markAsRead } = useNotifications();
  const { myActiveLostDevice, incomingRequests } = useAntiTheft();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-campus-600 to-campus-400 p-0.5 shadow-lg shadow-campus-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Bot className="w-5 h-5 text-campus-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight font-display bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  SmartCampus
                </span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-campus-500/20 text-campus-300 border border-campus-500/30">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase font-medium">
                Lost & Found Intelligence
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <Link
              to="/reports"
              className={`px-3 py-2 rounded-lg transition ${
                isActive('/reports')
                  ? 'bg-slate-800 text-campus-400 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Browse Reports
            </Link>

            <Link
              to="/dashboard"
              className={`px-3 py-2 rounded-lg transition ${
                isActive('/dashboard')
                  ? 'bg-slate-800 text-campus-400 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              My Dashboard
            </Link>

            <Link
              to="/matches"
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                isActive('/matches')
                  ? 'bg-slate-800 text-campus-400 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Matches</span>
            </Link>

            <Link
              to="/claims"
              className={`px-3 py-2 rounded-lg transition ${
                isActive('/claims')
                  ? 'bg-slate-800 text-campus-400 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Claims
            </Link>

            <Link
              to="/messages"
              className={`px-3 py-2 rounded-lg transition ${
                isActive('/messages')
                  ? 'bg-slate-800 text-campus-400 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Safe Chat
            </Link>

            <Link
              to="/friends"
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                isActive('/friends')
                  ? 'bg-slate-800 text-campus-400 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Campus Network</span>
              {incomingRequests.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500" />
              )}
            </Link>

            <Link
              to="/lost-device/setup"
              className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${
                location.pathname.startsWith('/lost-device')
                  ? 'bg-rose-500/10 text-rose-400 font-semibold border border-rose-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Lost Device</span>
              {myActiveLostDevice && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              )}
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-lg transition flex items-center gap-1 ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30'
                    : 'text-amber-400 hover:bg-slate-900'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            )}
          </nav>

          {/* Action CTAs & Right Controls */}
          <div className="flex items-center gap-2.5">
            {/* Quick Report Buttons */}
            <div className="hidden lg:flex items-center gap-2">
              <Link
                to="/report/lost"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-semibold shadow-md shadow-rose-900/30 flex items-center gap-1 transition"
              >
                <span>I Lost Something</span>
              </Link>

              <Link
                to="/report/found"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-900/30 flex items-center gap-1 transition"
              >
                <span>I Found Something</span>
              </Link>
            </div>

            {/* Notification Bell with Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setUserDropdownOpen(false);
                }}
                className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-850 border border-slate-800 transition"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-50 overflow-hidden">
                  <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-campus-500/20 text-campus-400">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <Link
                      to="/notifications"
                      onClick={() => setNotifDropdownOpen(false)}
                      className="text-xs text-campus-400 hover:text-campus-300 font-semibold"
                    >
                      View All
                    </Link>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        No notifications yet. AI match alerts will appear here.
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.notificationId}
                          onClick={() => {
                            markAsRead(n.notificationId);
                            setNotifDropdownOpen(false);
                            if (n.matchId) navigate(`/matches/${n.matchId}`);
                            else if (n.conversationId) navigate(`/messages/${n.conversationId}`);
                            else if (n.claimId) navigate('/claims');
                          }}
                          className={`p-3 hover:bg-slate-800/80 cursor-pointer transition flex items-start gap-2.5 ${
                            !n.read ? 'bg-campus-950/20' : ''
                          }`}
                        >
                          <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                            n.type === 'POTENTIAL_MATCH'
                              ? 'bg-campus-500/20 text-campus-400'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {n.type === 'POTENTIAL_MATCH' ? <Bot className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className="text-xs font-semibold text-slate-200 truncate">{n.title}</p>
                              {!n.read && <span className="w-2 h-2 rounded-full bg-campus-400 flex-shrink-0" />}
                            </div>
                            <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{n.message}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Persona Switcher / User Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setUserDropdownOpen(!userDropdownOpen);
                  setNotifDropdownOpen(false);
                }}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900 transition"
              >
                {currentUser?.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-campus-500/20 text-campus-400 flex items-center justify-center font-bold text-xs">
                    {currentUser?.name?.charAt(0) || 'U'}
                  </div>
                )}
                <span className="hidden sm:block text-xs font-semibold text-slate-200 max-w-[100px] truncate">
                  {currentUser?.name || 'Account'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-50 p-2">
                  <div className="p-2.5 border-b border-slate-800 mb-2">
                    <p className="text-xs font-bold text-slate-100">{currentUser?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser?.email}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                      isAdmin ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-campus-500/20 text-campus-300'
                    }`}>
                      ROLE: {role}
                    </span>
                  </div>

                  {/* Demo Switcher */}
                  <div className="mb-2 p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1.5 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" /> Switch Demo Persona:
                    </p>
                    <div className="space-y-1">
                      {DEMO_USERS.map((u) => (
                        <button
                          key={u.userId}
                          onClick={() => {
                            switchDemoUser(u.userId);
                            setUserDropdownOpen(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                            currentUser?.userId === u.userId
                              ? 'bg-campus-500/20 text-campus-300 font-semibold border border-campus-500/30'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate">{u.name}</span>
                          <span className="text-[10px] opacity-75">{u.role}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="w-full px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800 flex items-center gap-2 transition"
                    >
                      <UserIcon className="w-4 h-4 text-slate-400" />
                      <span>My Profile</span>
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-950/30 flex items-center gap-2 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/report/lost"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-center rounded-xl bg-rose-600 text-white font-semibold text-xs shadow-md"
            >
              I Lost Something
            </Link>
            <Link
              to="/report/found"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 text-center rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-md"
            >
              I Found Something
            </Link>
          </div>

          <div className="space-y-1">
            <Link
              to="/reports"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-900"
            >
              Browse Reports
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-900"
            >
              My Dashboard
            </Link>
            <Link
              to="/matches"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-900"
            >
              AI Matches
            </Link>
            <Link
              to="/claims"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-900"
            >
              Claims
            </Link>
            <Link
              to="/messages"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-900"
            >
              Safe Chat
            </Link>

            <Link
              to="/friends"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-900 flex items-center gap-2"
            >
              <Users className="w-4 h-4" /> Campus Network
              {incomingRequests.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white ml-auto">
                  {incomingRequests.length}
                </span>
              )}
            </Link>
            <Link
              to="/lost-device/setup"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                myActiveLostDevice
                  ? 'text-rose-400 font-semibold bg-rose-950/30'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              Lost Device Mode
              {myActiveLostDevice && (
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse ml-auto" />
              )}
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-amber-400 font-semibold hover:bg-slate-900"
              >
                Admin Panel
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
