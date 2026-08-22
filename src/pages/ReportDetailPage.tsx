import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Tag,
  Bot,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Share2,
  Trash2
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { VerificationClaimModal } from '../components/claims/VerificationClaimModal';

export const ReportDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getReportById, getMatchesForReport, deleteReport, getOrCreateConversation } = useReports();
  const { currentUser, isAdmin } = useAuth();

  const report = getReportById(id || '');
  const matches = getMatchesForReport(id || '');

  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!report) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-200">Report Not Found</h2>
        <p className="text-xs text-slate-400">The requested report ID may have been deleted or does not exist.</p>
        <Link
          to="/reports"
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-campus-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Browse</span>
        </Link>
      </div>
    );
  }

  const isOwner = currentUser?.userId === report.userId;
  const isLost = report.type === 'LOST';
  const isResolved = report.status === 'RESOLVED' || report.status === 'RETURNED';

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenChat = () => {
    if (!currentUser) return;
    const convId = getOrCreateConversation(
      [currentUser.userId, report.userId],
      {
        [currentUser.userId]: currentUser.name,
        [report.userId]: report.userName,
      },
      report.reportId
    );
    navigate(`/messages/${convId}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 font-semibold transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Photo & Author */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800 bg-slate-900">
            {report.imageUrl ? (
              <img
                src={report.imageUrl}
                alt={report.title}
                className="w-full h-80 object-cover object-center"
              />
            ) : (
              <div className="w-full h-80 flex flex-col items-center justify-center text-slate-600 bg-slate-950">
                <Tag className="w-16 h-16 mb-2 stroke-1" />
                <span className="text-xs">No Photo Available</span>
              </div>
            )}

            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs">
              <span className={`px-2.5 py-1 rounded-full font-bold uppercase ${
                isLost ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}>
                {report.type} ITEM
              </span>
              <span className="font-semibold text-slate-300">
                Status: <strong className="text-campus-400">{report.status}</strong>
              </span>
            </div>
          </div>

          {/* Reporter Persona Card */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <h4 className="font-bold text-slate-300">Reported By</h4>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-campus-400 flex items-center justify-center font-bold">
                {report.userName.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-200 truncate">{report.userName}</p>
                <p className="text-[11px] text-slate-400 font-mono">ID: {report.userId}</p>
              </div>
            </div>

            {!isOwner && currentUser && (
              <div className="pt-2">
                <button
                  onClick={handleOpenChat}
                  className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-campus-300 font-semibold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send Safe In-App Message</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Title, AI Analysis, Matches, Actions */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Title & Actions */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-campus-400 uppercase tracking-wider">
                  {report.category}
                </span>
                <h1 className="text-3xl font-bold text-slate-100 font-display mt-0.5">
                  {report.title}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition text-xs flex items-center gap-1"
                  title="Copy link"
                >
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
                </button>

                {(isOwner || isAdmin) && (
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this report?')) {
                        deleteReport(report.reportId);
                        navigate('/reports');
                      }
                    }}
                    className="p-2 rounded-xl bg-rose-950/40 border border-rose-800/40 text-rose-400 hover:bg-rose-900/60 transition text-xs"
                    title="Delete report"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Time & Location details */}
            <div className="flex flex-wrap gap-4 text-xs text-slate-300 pt-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-campus-400" />
                <span>
                  <strong>{report.locationName}</strong> {report.specificLocation && `(${report.specificLocation})`}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-campus-400" />
                <span>{report.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-campus-400" />
                <span>{report.time}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Item Description
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
              {report.description}
            </p>
          </div>

          {/* AI Multimodal Analysis Card */}
          {report.aiAnalysis && (
            <div className="glass-panel p-5 rounded-2xl border border-campus-500/30 bg-slate-900/80 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-campus-500/20 text-campus-400 flex items-center justify-center font-bold">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <span>Gemini AI Extracted Characteristics</span>
                      <Sparkles className="w-3 h-3 text-amber-400" />
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Model: {report.aiAnalysis.modelUsed} • Confidence: {Math.round(report.aiAnalysis.confidence * 100)}%
                    </p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-campus-500/10 text-campus-300 border border-campus-500/20">
                  {report.aiAnalysis.itemType}
                </span>
              </div>

              {/* Extracted Attributes Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {report.aiAnalysis.brand && (
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Identified Brand</span>
                    <span className="font-bold text-slate-100">{report.aiAnalysis.brand}</span>
                  </div>
                )}

                {report.aiAnalysis.colors?.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block font-semibold">Colors Detected</span>
                    <span className="font-semibold text-slate-200 capitalize">
                      {report.aiAnalysis.colors.join(', ')}
                    </span>
                  </div>
                )}

                {report.aiAnalysis.distinctiveFeatures?.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 sm:col-span-2">
                    <span className="text-[10px] text-amber-400 block font-semibold">Distinctive Features & Markings</span>
                    <ul className="list-disc list-inside text-slate-300 text-[11px] mt-0.5 space-y-0.5">
                      {report.aiAnalysis.distinctiveFeatures.map((feat, i) => (
                        <li key={i}>{feat}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Active Potential Matches Banner */}
          {matches.length > 0 && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-campus-950/60 via-slate-900 to-indigo-950/40 border border-campus-500/40 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                  <h3 className="font-bold text-sm text-slate-100">
                    {matches.length} AI Potential Match{matches.length > 1 ? 'es' : ''} Identified!
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Up to {Math.max(...matches.map(m => m.score))}% Match
                </span>
              </div>

              <div className="space-y-2 pt-1">
                {matches.map((m) => (
                  <Link
                    key={m.matchId}
                    to={`/matches/${m.matchId}`}
                    className="p-3 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-campus-500/50 flex items-center justify-between gap-3 text-xs transition"
                  >
                    <div>
                      <span className="font-bold text-slate-200">
                        {isLost ? `Found Item: ${m.foundReport?.title}` : `Lost Item: ${m.lostReport?.title}`}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Reason: {m.reasons[0]}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-bold font-display text-emerald-400 text-sm">{m.score}%</span>
                      <span className="block text-[10px] text-campus-400">View Match →</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Action Claim Button */}
          {!isLost && !isResolved && (
            <div className="pt-2">
              <button
                onClick={() => setClaimModalOpen(true)}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-campus-600 to-indigo-600 hover:from-campus-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl transition flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>This is My Item - Start Verification Claim</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Claim Modal */}
      {claimModalOpen && (
        <VerificationClaimModal
          isOpen={claimModalOpen}
          onClose={() => setClaimModalOpen(false)}
          lostReport={report}
          foundReport={report}
        />
      )}
    </div>
  );
};
