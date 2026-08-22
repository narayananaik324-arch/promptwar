import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Calendar,
  Clock,
  MessageSquare,
  XCircle,
  HelpCircle,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { ConfidenceMeter } from '../components/common/ConfidenceMeter';
import { VerificationClaimModal } from '../components/claims/VerificationClaimModal';

export const MatchDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getMatchById, getOrCreateConversation } = useReports();
  const { currentUser } = useAuth();

  const match = getMatchById(id || '');
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!match) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-200">Match Record Not Found</h2>
        <p className="text-xs text-slate-400">The match record may have expired or been resolved.</p>
        <Link
          to="/matches"
          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-campus-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Matches</span>
        </Link>
      </div>
    );
  }

  const lost = match.lostReport;
  const found = match.foundReport;

  const isLostOwner = currentUser?.userId === match.lostUserId;
  const isFinder = currentUser?.userId === match.foundUserId;

  const handleOpenChat = () => {
    if (!currentUser || !found) return;
    const convId = getOrCreateConversation(
      [currentUser.userId, found.userId],
      {
        [currentUser.userId]: currentUser.name,
        [found.userId]: found.userName,
      },
      found.reportId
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
        <span>Back to Matches</span>
      </button>

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-campus-500/10 text-campus-400 border border-campus-500/20 mb-2">
            <Bot className="w-3.5 h-3.5" />
            <span>AI Multimodal Comparison Result</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-display">
            Potential Item Match
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Match ID: <span className="font-mono text-campus-400">{match.matchId}</span>
          </p>
        </div>

        {/* Action Button for Claim */}
        <button
          onClick={() => setClaimModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-campus-600 to-indigo-600 hover:from-campus-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Start Verification Claim</span>
        </button>
      </div>

      {/* Mandatory Disclaimer Alert */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-campus-500/30 text-xs text-slate-300 flex items-start gap-3 shadow-lg">
        <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-100 block mb-0.5">
            Important Notice Regarding AI Matches:
          </span>
          <p className="text-slate-300 leading-relaxed">
            This is an <strong className="text-campus-300">AI-suggested potential match</strong>, not proof of ownership. The system does not declare absolute ownership automatically. Please verify unique distinctive details (e.g. inside contents, serial numbers, specific markings) before claiming the item.
          </p>
        </div>
      </div>

      {/* 1. SIDE-BY-SIDE VISUAL COMPARISON */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Your Lost Report */}
        <div className="glass-panel p-6 rounded-3xl border border-rose-500/30 bg-slate-900/80 space-y-4 relative">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 uppercase">
              Your Lost Report
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Owner: {lost?.userName}
            </span>
          </div>

          <div className="h-60 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
            {lost?.imageUrl ? (
              <img
                src={lost.imageUrl}
                alt={lost.title}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 text-xs">
                No Photo Provided in Lost Report
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-100">{lost?.title}</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed whitespace-pre-wrap">
              {lost?.description}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span>{lost?.locationName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-rose-400" />
              <span>{lost?.date} at {lost?.time}</span>
            </div>
          </div>
        </div>

        {/* Right: Possible Found Item */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-slate-900/80 space-y-4 relative">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
              Possible Found Item
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Finder: {found?.userName}
            </span>
          </div>

          <div className="h-60 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800">
            {found?.imageUrl ? (
              <img
                src={found.imageUrl}
                alt={found.title}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 text-xs">
                No Photo Provided in Found Report
              </div>
            )}
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-100">{found?.title}</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed whitespace-pre-wrap">
              {found?.description}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>{found?.locationName}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{found?.date} at {found?.time}</span>
            </div>
          </div>

          {/* Finder Identity — shown only to authorized lost item owner or admin */}
          {found && (currentUser?.userId === match.lostUserId || currentUser?.role === 'ADMIN') && (
            <div className="pt-3 border-t border-emerald-800/40 space-y-3">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-campus-400" />
                <span className="text-xs font-bold text-slate-200">Finder Details</span>
                <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-campus-500/10 text-campus-400 border border-campus-500/20">
                  Authorized View
                </span>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                {/* Finder Photo */}
                {found.reporterPhotoUrl ? (
                  <img
                    src={found.reporterPhotoUrl}
                    alt={`${found.userName}'s photo`}
                    className="w-14 h-14 rounded-xl object-cover border-2 border-emerald-500/50 flex-shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-slate-800 border-2 border-slate-700 flex items-center justify-center flex-shrink-0">
                    <HelpCircle className="w-6 h-6 text-slate-600" />
                  </div>
                )}

                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold text-slate-100 truncate">{found.userName}</p>
                  {found.finderClass && (
                    <p className="text-xs text-slate-400">
                      Class: <span className="text-slate-200 font-semibold">{found.finderClass}</span>
                    </p>
                  )}
                  {found.finderSection && (
                    <p className="text-xs text-slate-400">
                      Section: <span className="text-slate-200 font-semibold">{found.finderSection}</span>
                    </p>
                  )}
                  {!found.finderClass && !found.finderSection && (
                    <p className="text-[11px] text-slate-500">Class/section not provided</p>
                  )}
                </div>
              </div>

              {found.reporterPhotoUrl && (
                <p className="text-[11px] text-slate-500 leading-snug">
                  Photo provided by the person who reported finding this item. Not used for facial recognition.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. MATCH CONFIDENCE & WEIGHTED BREAKDOWN */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        <div className="flex flex-col items-center justify-center text-center">
          <ConfidenceMeter
            score={match.score}
            label={match.label}
            size="lg"
            showBreakdown={true}
            factorBreakdown={match.factorBreakdown}
          />
        </div>

        <div className="md:col-span-2 space-y-6">
          {/* Why AI thinks this is a match */}
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Why We Think This May Be a Match</span>
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {match.reasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Points of difference or unconfirmed details */}
          {match.differences.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Possible Differences or Unverified Details</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {match.differences.map((diff, i) => (
                  <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-amber-950/20 border border-amber-800/30 text-amber-200">
                    <span className="text-amber-400 font-bold">⚠</span>
                    <span>{diff}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendation */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
            <strong className="text-slate-300">AI Recommendation:</strong> {match.recommendation}
          </div>
        </div>
      </div>

      {/* 3. ACTION CONTROLS */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDismissed(true)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold transition flex items-center gap-1.5"
          >
            <XCircle className="w-4 h-4" />
            <span>{dismissed ? 'Dismissed' : 'This Is Not My Item'}</span>
          </button>

          <button
            onClick={handleOpenChat}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-campus-300 hover:text-campus-200 text-xs font-semibold transition flex items-center gap-1.5 border border-slate-700"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Safe In-App Message</span>
          </button>
        </div>

        <button
          onClick={() => setClaimModalOpen(true)}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-bold text-xs shadow-xl transition flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Start Verification & Claim</span>
        </button>
      </div>

      {/* Modal */}
      {lost && found && (
        <VerificationClaimModal
          isOpen={claimModalOpen}
          onClose={() => setClaimModalOpen(false)}
          match={match}
          lostReport={lost}
          foundReport={found}
        />
      )}
    </div>
  );
};
