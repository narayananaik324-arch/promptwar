import React, { useState } from 'react';
import {
  Shield,
  FileText,
  Bot,
  Sparkles,
  ShieldCheck,
  MapPin,
  Tag,
  Trash2,
  CheckCircle2,
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { ReportStatus, ClaimStatus } from '../types';

export const AdminPage: React.FC = () => {
  const {
    reports,
    matches,
    claims,
    campusLocations,
    categories,
    deleteReport,
    updateReportStatus,
    updateClaimStatus,
    resetToDemoData
  } = useReports();
  const { isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'REPORTS' | 'MATCHES' | 'CLAIMS' | 'LOCATIONS'>('REPORTS');
  const [searchTerm, setSearchTerm] = useState('');

  // Non-admin guard notice
  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
          <Shield className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-100 font-display">
          Admin Access Required
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          You are currently signed in as a normal student. Please switch your persona to <strong>"Officer Davis (Campus Security Admin)"</strong> in the navbar user menu to access this control center.
        </p>
      </div>
    );
  }

  const resolvedReportsCount = reports.filter(r => r.status === 'RESOLVED' || r.status === 'RETURNED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 mb-2">
            <Shield className="w-3.5 h-3.5" />
            <span>Campus Security & Lost Property Control Panel</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-display">
            Admin Management Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Oversee campus reports, moderate AI matching thresholds, review claims, and configure campus zones
          </p>
        </div>

        <button
          onClick={() => {
            if (confirm('Reset database to clean initial demonstration dataset?')) {
              resetToDemoData();
            }
          }}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-rose-400 hover:text-rose-300 font-semibold text-xs transition flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block">Total Campus Reports</span>
          <span className="text-2xl font-bold font-display text-slate-100 mt-1 block">
            {reports.length}
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block">AI Matches Generated</span>
          <span className="text-2xl font-bold font-display text-campus-400 mt-1 block">
            {matches.length}
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block">Claims Under Review</span>
          <span className="text-2xl font-bold font-display text-amber-400 mt-1 block">
            {claims.length}
          </span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold block">Items Recovered / Resolved</span>
          <span className="text-2xl font-bold font-display text-emerald-400 mt-1 block">
            {resolvedReportsCount}
          </span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex border-b border-slate-800 gap-2 text-xs font-semibold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('REPORTS')}
          className={`px-4 py-2.5 rounded-xl transition ${
            activeTab === 'REPORTS'
              ? 'bg-campus-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          All Reports ({reports.length})
        </button>

        <button
          onClick={() => setActiveTab('MATCHES')}
          className={`px-4 py-2.5 rounded-xl transition ${
            activeTab === 'MATCHES'
              ? 'bg-campus-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          AI Match Audit ({matches.length})
        </button>

        <button
          onClick={() => setActiveTab('CLAIMS')}
          className={`px-4 py-2.5 rounded-xl transition ${
            activeTab === 'CLAIMS'
              ? 'bg-campus-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Claims Review ({claims.length})
        </button>

        <button
          onClick={() => setActiveTab('LOCATIONS')}
          className={`px-4 py-2.5 rounded-xl transition ${
            activeTab === 'LOCATIONS'
              ? 'bg-campus-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          Campus Locations ({campusLocations.length})
        </button>
      </div>

      {/* Tab 1: All Reports Management */}
      {activeTab === 'REPORTS' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100">Campus Reports Registry</h3>
            <span className="text-xs text-slate-400">Total: {reports.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3">Type</th>
                  <th className="p-3">Title & Category</th>
                  <th className="p-3">Location & Time</th>
                  <th className="p-3">Reported By</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {reports.map((r) => (
                  <tr key={r.reportId} className="hover:bg-slate-900/60 transition">
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        r.type === 'LOST' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {r.type}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-slate-100">
                      <div>{r.title}</div>
                      <span className="text-[10px] text-slate-400 font-normal">{r.category}</span>
                    </td>
                    <td className="p-3">
                      <div>{r.locationName}</div>
                      <span className="text-[10px] text-slate-500">{r.date} {r.time}</span>
                    </td>
                    <td className="p-3 font-mono text-[11px]">
                      {r.userName}
                    </td>
                    <td className="p-3">
                      <select
                        value={r.status}
                        onChange={(e) => updateReportStatus(r.reportId, e.target.value as ReportStatus)}
                        className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-slate-200 text-xs"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="MATCH_FOUND">MATCH_FOUND</option>
                        <option value="CLAIM_PENDING">CLAIM_PENDING</option>
                        <option value="RETURNED">RETURNED</option>
                        <option value="RESOLVED">RESOLVED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`Delete report ${r.title}?`)) {
                            deleteReport(r.reportId);
                          }
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: AI Match Audit */}
      {activeTab === 'MATCHES' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100">AI Match Audit Trail</h3>
            <span className="text-xs text-slate-400">Total: {matches.length} Matches</span>
          </div>

          <div className="space-y-3">
            {matches.map((m) => (
              <div key={m.matchId} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1 rounded-xl bg-campus-500/20 text-campus-300 font-bold border border-campus-500/30">
                    {m.score}%
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-200">
                      LOST: "{m.lostReport?.title}" ⟷ FOUND: "{m.foundReport?.title}"
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{m.reasons[0]}</p>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Model: {m.isAiGenerated ? 'Gemini 1.5/2.0 Multimodal' : 'Deterministic Fallback'} • Match ID: {m.matchId}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                    {m.notificationSent ? 'Owner Notified ✓' : 'Below Auto-Threshold'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Claims Review */}
      {activeTab === 'CLAIMS' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100">Campus Verification Claims</h3>
            <span className="text-xs text-slate-400">Total: {claims.length}</span>
          </div>

          <div className="space-y-4">
            {claims.map((claim) => (
              <div key={claim.claimId} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-100">
                    Claim #{claim.claimId} • Claimant: {claim.claimantName}
                  </span>
                  <select
                    value={claim.status}
                    onChange={(e) => updateClaimStatus(claim.claimId, e.target.value as ClaimStatus)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="RETURNED">RETURNED</option>
                    <option value="CLOSED">CLOSED / RESOLVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
                <p className="text-slate-300 text-[11px]">
                  <strong>Proof Provided:</strong> {claim.verificationAnswers.distinctiveMarkings} | {claim.verificationAnswers.secretDetails}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Campus Locations */}
      {activeTab === 'LOCATIONS' && (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100">Campus Building & Zone Directory</h3>
            <span className="text-xs text-slate-400">{campusLocations.length} Registered Locations</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {campusLocations.map((loc) => (
              <div key={loc.id} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="font-bold text-slate-200 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-campus-400" />
                  <span>{loc.name}</span>
                </div>
                <p className="text-[11px] text-slate-400">{loc.building} • {loc.floor}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
