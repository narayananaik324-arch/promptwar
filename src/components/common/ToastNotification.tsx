import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, X, Sparkles, ArrowRight, Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

export const ToastNotification: React.FC = () => {
  const { activeToast, dismissToast } = useNotifications();
  const navigate = useNavigate();

  if (!activeToast) return null;

  const isMatch = activeToast.type === 'POTENTIAL_MATCH';

  const handleClick = () => {
    dismissToast();
    if (activeToast.matchId) {
      navigate(`/matches/${activeToast.matchId}`);
    } else if (activeToast.conversationId) {
      navigate(`/messages/${activeToast.conversationId}`);
    } else if (activeToast.claimId) {
      navigate('/claims');
    } else {
      navigate('/notifications');
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-bounce-subtle">
      <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all ${
        isMatch
          ? 'bg-slate-900/95 border-campus-500/50 shadow-campus-500/20 text-slate-100'
          : 'bg-slate-900/95 border-slate-700 shadow-black/50 text-slate-100'
      }`}>
        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-xl flex-shrink-0 ${
            isMatch
              ? 'bg-campus-500/20 text-campus-400 border border-campus-500/30'
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          }`}>
            {isMatch ? <Bot className="w-6 h-6 animate-pulse" /> : <Bell className="w-6 h-6" />}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-slate-100 flex items-center gap-1">
                  {activeToast.title}
                </span>
                {isMatch && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5" /> AI AUTO
                  </span>
                )}
              </div>
              <button
                onClick={dismissToast}
                className="text-slate-400 hover:text-slate-200 p-1 rounded-md transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              {activeToast.message}
            </p>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
              <span className="text-[11px] text-slate-400">Just now</span>
              <button
                onClick={handleClick}
                className="px-3 py-1.5 rounded-lg bg-campus-600 hover:bg-campus-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-md"
              >
                <span>{isMatch ? 'Review Match' : 'View Details'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
