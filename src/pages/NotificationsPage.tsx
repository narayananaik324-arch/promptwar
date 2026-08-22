import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  Sparkles,
  ShieldCheck,
  MessageSquare,
  CheckCheck,
  Trash2,
  ArrowRight,
  Filter
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { NotificationType } from '../types';

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState<'ALL' | NotificationType>('ALL');

  const filteredNotifications = notifications.filter((n) => {
    if (typeFilter === 'ALL') return true;
    return n.type === typeFilter;
  });

  const handleNotificationClick = (n: any) => {
    markAsRead(n.notificationId);
    if (n.matchId) {
      navigate(`/matches/${n.matchId}`);
    } else if (n.conversationId) {
      navigate(`/messages/${n.conversationId}`);
    } else if (n.claimId) {
      navigate('/claims');
    } else if (n.reportId) {
      navigate(`/reports/${n.reportId}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-campus-500/10 text-campus-400 border border-campus-500/20 mb-2">
            <Bell className="w-3.5 h-3.5" />
            <span>Alerts & Notifications Hub</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-display">
            Notification Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time automatic AI match updates, claim verifications, and system announcements
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-campus-400 font-semibold text-xs transition flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        <button
          onClick={() => setTypeFilter('ALL')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold transition ${
            typeFilter === 'ALL'
              ? 'bg-campus-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          All ({notifications.length})
        </button>

        <button
          onClick={() => setTypeFilter('POTENTIAL_MATCH')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold flex items-center gap-1 transition ${
            typeFilter === 'POTENTIAL_MATCH'
              ? 'bg-campus-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Bot className="w-3.5 h-3.5 text-amber-400" />
          <span>AI Matches</span>
        </button>

        <button
          onClick={() => setTypeFilter('CLAIM_UPDATE')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold flex items-center gap-1 transition ${
            typeFilter === 'CLAIM_UPDATE'
              ? 'bg-campus-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Claims</span>
        </button>

        <button
          onClick={() => setTypeFilter('NEW_MESSAGE')}
          className={`px-3.5 py-1.5 rounded-xl font-semibold flex items-center gap-1 transition ${
            typeFilter === 'NEW_MESSAGE'
              ? 'bg-campus-600 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
          <span>Messages</span>
        </button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl border border-slate-800 text-center space-y-3">
          <Bell className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No notifications in this category</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            When our AI identifies a match for your lost report, an instant notification will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((n) => {
            const isMatch = n.type === 'POTENTIAL_MATCH';

            return (
              <div
                key={n.notificationId}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer ${
                  !n.read
                    ? 'bg-slate-900/90 border-campus-500/40 shadow-lg shadow-campus-500/5'
                    : 'glass-panel border-slate-800/80 hover:border-slate-700'
                }`}
                onClick={() => handleNotificationClick(n)}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className={`p-2.5 rounded-xl flex-shrink-0 mt-0.5 ${
                    isMatch
                      ? 'bg-campus-500/20 text-campus-400 border border-campus-500/30'
                      : n.type === 'CLAIM_UPDATE'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                  }`}>
                    {isMatch ? <Bot className="w-5 h-5" /> : n.type === 'CLAIM_UPDATE' ? <ShieldCheck className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-100">{n.title}</h4>
                      {!n.read && (
                        <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-slate-500 font-mono block pt-0.5">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(n.notificationId);
                    }}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                    title="Delete notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNotificationClick(n);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-campus-600 hover:bg-campus-500 text-white font-semibold text-xs flex items-center gap-1 shadow-md transition"
                  >
                    <span>{isMatch ? 'Review Match' : 'View'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
