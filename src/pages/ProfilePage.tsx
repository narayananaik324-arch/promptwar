import React from 'react';
import { User, Mail, Shield, Building, Award, Bot, Calendar, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../context/ReportContext';

export const ProfilePage: React.FC = () => {
  const { currentUser, role } = useAuth();
  const { reports, matches, claims } = useReports();

  const userReports = reports.filter((r) => r.userId === currentUser?.userId);
  const userLost = userReports.filter((r) => r.type === 'LOST');
  const userFound = userReports.filter((r) => r.type === 'FOUND');
  const userClaims = claims.filter((c) => c.claimantId === currentUser?.userId);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          {currentUser?.photoURL ? (
            <img
              src={currentUser.photoURL}
              alt={currentUser.name}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-campus-500/50 shadow-xl"
            />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-campus-500/20 text-campus-400 font-bold text-3xl flex items-center justify-center border-2 border-campus-500/30">
              {currentUser?.name?.charAt(0) || 'U'}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-bold text-slate-100 font-display">{currentUser?.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                role === 'ADMIN' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-campus-500/20 text-campus-300'
              }`}>
                {role}
              </span>
            </div>
            <p className="text-xs text-slate-400">{currentUser?.email}</p>
            <p className="text-xs text-slate-400">
              Department: <strong className="text-slate-300">{currentUser?.department || 'Computer Science'}</strong>
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              Student ID: {currentUser?.studentId || 'CS2024-8831'}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Reports</span>
            <span className="text-xl font-bold font-display text-slate-100 block mt-0.5">
              {userReports.length}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Lost Items</span>
            <span className="text-xl font-bold font-display text-rose-400 block mt-0.5">
              {userLost.length}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Found Items</span>
            <span className="text-xl font-bold font-display text-emerald-400 block mt-0.5">
              {userFound.length}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Claims Filed</span>
            <span className="text-xl font-bold font-display text-amber-400 block mt-0.5">
              {userClaims.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
