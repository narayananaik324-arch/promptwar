import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Bot,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowRight,
  Plus,
  Bell,
  MessageSquare,
  AlertCircle,
  TrendingUp,
  Tag,
  Users,
  ShieldAlert,
  Star,
  Smartphone,
  Eye,
  Camera,
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useAntiTheft } from '../context/AntiTheftContext';
import { ReportCard } from '../components/common/ReportCard';

export const DashboardPage: React.FC = () => {
  const { reports, matches, claims, getUserMatches, getUserClaims } = useReports();
  const { currentUser, role } = useAuth();
  const { notifications, unreadCount } = useNotifications();
  const {
    myConnections,
    emergencyContacts,
    myActiveLostDevice,
    recoveryEvents,
  } = useAntiTheft();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'LOST' | 'FOUND' | 'MATCHES' | 'CLAIMS' | 'RECOVERY'>('LOST');

  const userId = currentUser?.userId || '';
  const myLostReports = reports.filter((r) => r.userId === userId && r.type === 'LOST');
  const myFoundReports = reports.filter((r) => r.userId === userId && r.type === 'FOUND');
  const myMatches = getUserMatches(userId);
  const myClaims = getUserClaims(userId);

  // Relevant recovery events: owned by user OR where user was notified as emergency contact
  const relevantRecoveryEvents = recoveryEvents.filter(
    (e) => e.ownerId === userId || e.notifiedFriendIds.includes(userId)
  );

  // Highest confidence active match for user
  const highestMatch = myMatches.find((m) => m.score >= 80);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-campus-500/10 text-campus-400 border border-campus-500/20">
            <Bot className="w-3.5 h-3.5" />
            <span>Student Dashboard • {role} Account</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-display">
            Welcome, {currentUser?.name || 'Student'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {currentUser?.department || 'University Campus'} • ID: {currentUser?.studentId || 'N/A'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/report/lost"
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Lost Item</span>
          </Link>
          <Link
            to="/report/found"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Found Item</span>
          </Link>
          <Link
            to="/lost-device/setup"
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border ${
              myActiveLostDevice
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>{myActiveLostDevice ? 'Lost Mode Active' : 'Lost Device Mode'}</span>
          </Link>
        </div>
      </div>

      {/* QUICK ACTIONS NAV HUB (Requirement 14) */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
          Campus Action Center
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          <Link
            to="/report/lost"
            className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 hover:border-rose-500/60 hover:bg-rose-950/40 transition flex flex-col items-center text-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Lost Something</span>
          </Link>

          <Link
            to="/report/found"
            className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 hover:border-emerald-500/60 hover:bg-emerald-950/40 transition flex flex-col items-center text-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Found Something</span>
          </Link>

          <Link
            to="/friends"
            className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-campus-500/50 hover:bg-slate-900 transition flex flex-col items-center text-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-campus-500/20 text-campus-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Campus Network</span>
          </Link>

          <Link
            to="/friends"
            className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/50 hover:bg-slate-900 transition flex flex-col items-center text-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Star className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Emergency Contacts</span>
          </Link>

          <Link
            to="/lost-device/setup"
            className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/50 hover:bg-slate-900 transition flex flex-col items-center text-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Smartphone className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Lost Device Mode</span>
          </Link>

          <button
            onClick={() => setActiveTab('RECOVERY')}
            className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-900 transition flex flex-col items-center text-center gap-2 group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Eye className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Recovery Alerts</span>
          </button>

          <Link
            to="/notifications"
            className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-campus-500/50 hover:bg-slate-900 transition flex flex-col items-center text-center gap-2 group relative"
          >
            <div className="w-9 h-9 rounded-xl bg-campus-500/20 text-campus-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Bell className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-slate-200">Notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-rose-500 text-white">
                {unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* POTENTIAL MATCH HIGHLIGHT BANNER (If active match exists) */}
      {highestMatch && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-campus-950 via-slate-900 to-indigo-950 border border-campus-500/50 shadow-2xl shadow-campus-500/10 space-y-4 animate-bounce-subtle">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-campus-500/20 text-campus-400 border border-campus-500/40 flex items-center justify-center flex-shrink-0 animate-pulse">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base text-slate-100">
                    🤖 Potential Match Found for Your Lost Item!
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {highestMatch.score}% Confidence
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Someone recently reported finding an item matching your lost <strong className="text-white font-semibold">"{highestMatch.lostReport?.title}"</strong> at {highestMatch.foundReport?.locationName}.
                </p>
              </div>
            </div>

            <Link
              to={`/matches/${highestMatch.matchId}`}
              className="px-5 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5 flex-shrink-0"
            >
              <span>View Match Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div
          onClick={() => setActiveTab('LOST')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'LOST'
              ? 'bg-rose-950/30 border-rose-500/50 shadow-lg'
              : 'glass-panel border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-xs text-slate-400 font-semibold block">My Lost Reports</span>
          <span className="text-2xl font-bold font-display text-rose-400 mt-1 block">
            {myLostReports.length}
          </span>
        </div>

        <div
          onClick={() => setActiveTab('FOUND')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'FOUND'
              ? 'bg-emerald-950/30 border-emerald-500/50 shadow-lg'
              : 'glass-panel border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-xs text-slate-400 font-semibold block">My Found Reports</span>
          <span className="text-2xl font-bold font-display text-emerald-400 mt-1 block">
            {myFoundReports.length}
          </span>
        </div>

        <div
          onClick={() => setActiveTab('MATCHES')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'MATCHES'
              ? 'bg-campus-950/30 border-campus-500/50 shadow-lg'
              : 'glass-panel border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-xs text-slate-400 font-semibold block">AI Matches</span>
          <span className="text-2xl font-bold font-display text-campus-400 mt-1 block">
            {myMatches.length}
          </span>
        </div>

        <div
          onClick={() => setActiveTab('CLAIMS')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'CLAIMS'
              ? 'bg-amber-950/30 border-amber-500/50 shadow-lg'
              : 'glass-panel border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-xs text-slate-400 font-semibold block">Active Claims</span>
          <span className="text-2xl font-bold font-display text-amber-400 mt-1 block">
            {myClaims.length}
          </span>
        </div>

        <div
          onClick={() => setActiveTab('RECOVERY')}
          className={`p-4 rounded-2xl border cursor-pointer transition ${
            activeTab === 'RECOVERY'
              ? 'bg-indigo-950/30 border-indigo-500/50 shadow-lg'
              : 'glass-panel border-slate-800 hover:border-slate-700'
          }`}
        >
          <span className="text-xs text-slate-400 font-semibold block">Recovery Alerts</span>
          <span className="text-2xl font-bold font-display text-indigo-400 mt-1 block">
            {relevantRecoveryEvents.length}
          </span>
        </div>
      </div>

      {/* Tabs Content */}
      <div className="space-y-6">
        {/* Tab 1: My Lost Items */}
        {activeTab === 'LOST' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-200 font-display">
                My Lost Items ({myLostReports.length})
              </h3>
              <Link
                to="/report/lost"
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Lost Item</span>
              </Link>
            </div>

            {myLostReports.length === 0 ? (
              <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No active lost reports</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  If you lost an item on campus, submit a report so AI can begin scanning for matches.
                </p>
                <div className="pt-2">
                  <Link
                    to="/report/lost"
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                  >
                    Report a Lost Item
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myLostReports.map((r) => (
                  <ReportCard key={r.reportId} report={r} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Found Items */}
        {activeTab === 'FOUND' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-200 font-display">
                My Found Items ({myFoundReports.length})
              </h3>
              <Link
                to="/report/found"
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Report Found Item</span>
              </Link>
            </div>

            {myFoundReports.length === 0 ? (
              <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <Bot className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No found items reported yet</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Help fellow students by reporting items you discover around campus buildings.
                </p>
                <div className="pt-2">
                  <Link
                    to="/report/found"
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                  >
                    Report a Found Item
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myFoundReports.map((r) => (
                  <ReportCard key={r.reportId} report={r} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: AI Matches */}
        {activeTab === 'MATCHES' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-200 font-display">
              AI Matches Associated With Your Reports ({myMatches.length})
            </h3>

            {myMatches.length === 0 ? (
              <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-2">
                <p className="text-sm text-slate-300 font-semibold">No matches identified yet</p>
                <p className="text-xs text-slate-500">AI monitors reports continuously.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myMatches.map((m) => (
                  <div
                    key={m.matchId}
                    className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-center px-3 py-1.5 rounded-xl bg-campus-500/20 text-campus-300 font-bold border border-campus-500/30 text-sm">
                        {m.score}%
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-100">
                          {m.lostReport?.title} ⟷ {m.foundReport?.title}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {m.reasons[0]}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/matches/${m.matchId}`}
                      className="px-4 py-2 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-semibold text-xs transition"
                    >
                      View Match
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Claims */}
        {activeTab === 'CLAIMS' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-200 font-display">
              Your Verification Claims ({myClaims.length})
            </h3>

            {myClaims.length === 0 ? (
              <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-2">
                <p className="text-sm text-slate-300 font-semibold">No claims active</p>
                <p className="text-xs text-slate-500">
                  When you initiate a claim on a matching found item, track the handover progress here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myClaims.map((claim) => (
                  <div
                    key={claim.claimId}
                    className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          STATUS: {claim.status}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">Claim #{claim.claimId}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2">
                        <strong>Distinctive Proof:</strong> {claim.verificationAnswers.distinctiveMarkings || 'Provided'}
                      </p>
                    </div>

                    <Link
                      to="/claims"
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition"
                    >
                      Track Claim
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Recovery Alerts */}
        {activeTab === 'RECOVERY' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-200 font-display">
                Anti-Theft Recovery Events ({relevantRecoveryEvents.length})
              </h3>
              <Link
                to="/lost-device/setup"
                className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Lost Device Settings</span>
              </Link>
            </div>

            {relevantRecoveryEvents.length === 0 ? (
              <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <ShieldAlert className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No active recovery events</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  When a lost phone is opened in recovery mode, verified recovery events appear here for you and your emergency contacts.
                </p>
                <div className="pt-2">
                  <Link
                    to="/lost-device/setup"
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                  >
                    Setup Lost Device Mode
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {relevantRecoveryEvents.map((evt) => (
                  <div
                    key={evt.eventId}
                    className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      {evt.capturedPhotoUrl ? (
                        <img
                          src={evt.capturedPhotoUrl}
                          alt="Recovery"
                          className="w-12 h-12 rounded-xl object-cover border border-rose-500/40 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 text-slate-500">
                          <Eye className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-100">{evt.appEvent}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono">
                            {new Date(evt.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Event ID: <span className="font-mono text-slate-300">{evt.eventId}</span> • Alerted: {evt.notifiedFriendIds.length} contact(s)
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/recovery/${evt.eventId}`}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition"
                    >
                      View Recovery Details
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
