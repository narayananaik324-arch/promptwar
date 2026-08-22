import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  User,
  Check,
  XCircle,
  PackageCheck
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { ClaimStatus } from '../types';

export const ClaimsPage: React.FC = () => {
  const { claims, updateClaimStatus, getReportById, getOrCreateConversation } = useReports();
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<'MY_CLAIMS' | 'ALL'>('MY_CLAIMS');

  const userId = currentUser?.userId || '';
  const myClaims = claims.filter((c) => c.claimantId === userId || c.finderId === userId);
  const displayClaims = (filter === 'MY_CLAIMS' && !isAdmin) ? myClaims : claims;

  const handleStatusUpdate = async (claimId: string, newStatus: ClaimStatus) => {
    await updateClaimStatus(claimId, newStatus);
  };

  const handleOpenChat = (claim: any) => {
    if (!currentUser) return;
    const otherId = claim.claimantId === currentUser.userId ? claim.finderId : claim.claimantId;
    const otherName = claim.claimantId === currentUser.userId ? claim.finderName : claim.claimantName;

    const convId = getOrCreateConversation(
      [currentUser.userId, otherId],
      {
        [currentUser.userId]: currentUser.name,
        [otherId]: otherName,
      },
      claim.foundReportId
    );
    navigate(`/messages/${convId}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Ownership Verification Tracking</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-display">
            Verification Claims & Handover
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track claims lifecycle: Submission → Proof Review → Handover at Campus Security → Case Resolution
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          <button
            onClick={() => setFilter('MY_CLAIMS')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              filter === 'MY_CLAIMS' ? 'bg-campus-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            My Claims ({myClaims.length})
          </button>
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              filter === 'ALL' ? 'bg-campus-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Campus Claims ({claims.length})
          </button>
        </div>
      </div>

      {/* Claims List */}
      {displayClaims.length === 0 ? (
        <div className="glass-panel p-16 rounded-3xl border border-slate-800 text-center space-y-3">
          <ShieldCheck className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No active verification claims</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            When you initiate a claim on a matching found item or another student claims an item you found, tracking appears here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {displayClaims.map((claim) => {
            const lostRep = getReportById(claim.lostReportId);
            const foundRep = getReportById(claim.foundReportId);

            const isClaimant = currentUser?.userId === claim.claimantId;
            const isFinder = currentUser?.userId === claim.finderId;
            const canManage = isFinder || isAdmin;

            let statusBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
            if (claim.status === 'APPROVED') statusBadge = 'bg-campus-500/20 text-campus-300 border-campus-500/30';
            if (claim.status === 'RETURNED') statusBadge = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
            if (claim.status === 'CLOSED') statusBadge = 'bg-slate-800 text-slate-300 border-slate-700';

            return (
              <div
                key={claim.claimId}
                className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 shadow-xl"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${statusBadge}`}>
                      {claim.status}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">ID: {claim.claimId}</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>Claimant: <strong className="text-slate-200">{claim.claimantName}</strong></span>
                    <span>•</span>
                    <span>Finder: <strong className="text-slate-200">{claim.finderName}</strong></span>
                  </div>
                </div>

                {/* Items Summary Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] uppercase tracking-wider text-rose-400 font-bold block mb-1">
                      Lost Item Claimed
                    </span>
                    <p className="font-bold text-sm text-slate-100">{lostRep?.title || 'Lost Item'}</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">{lostRep?.locationName}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold block mb-1">
                      Found Item Matched
                    </span>
                    <p className="font-bold text-sm text-slate-100">{foundRep?.title || 'Found Item'}</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">{foundRep?.locationName}</p>
                  </div>
                </div>

                {/* Verification Questionnaire Answers (Proof of Ownership) */}
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 text-xs">
                  <h4 className="font-bold text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-campus-400" />
                    <span>Submitted Proof of Ownership Answers</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300 text-[11px]">
                    <div>
                      <span className="text-slate-400 font-semibold block">Distinctive Markings / Wear:</span>
                      <p className="bg-slate-950/60 p-2 rounded-lg border border-slate-800 mt-1">
                        {claim.verificationAnswers.distinctiveMarkings || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <span className="text-slate-400 font-semibold block">Inside Contents / Secret Details:</span>
                      <p className="bg-slate-950/60 p-2 rounded-lg border border-slate-800 mt-1">
                        {claim.verificationAnswers.secretDetails || 'Not provided'}
                      </p>
                    </div>

                    {claim.verificationAnswers.serialNumberOrIdentifier && (
                      <div className="sm:col-span-2">
                        <span className="text-slate-400 font-semibold block">Serial # / Model ID:</span>
                        <p className="bg-slate-950/60 p-2 rounded-lg border border-slate-800 mt-1 font-mono text-campus-300">
                          {claim.verificationAnswers.serialNumberOrIdentifier}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Claim Handover Actions & Safe Chat */}
                <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <button
                    onClick={() => handleOpenChat(claim)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-campus-300 font-semibold text-xs transition flex items-center gap-1.5 border border-slate-700"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Coordinate Handover via Safe Chat</span>
                  </button>

                  {/* Status Progression Controls (for Finder or Admin) */}
                  {canManage && (
                    <div className="flex flex-wrap items-center gap-2">
                      {claim.status === 'PENDING' && (
                        <button
                          onClick={() => handleStatusUpdate(claim.claimId, 'APPROVED')}
                          className="px-3.5 py-1.5 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve Claim</span>
                        </button>
                      )}

                      {(claim.status === 'PENDING' || claim.status === 'APPROVED') && (
                        <button
                          onClick={() => handleStatusUpdate(claim.claimId, 'RETURNED')}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1"
                        >
                          <PackageCheck className="w-3.5 h-3.5" />
                          <span>Confirm Item Returned</span>
                        </button>
                      )}

                      {claim.status === 'RETURNED' && (
                        <button
                          onClick={() => handleStatusUpdate(claim.claimId, 'CLOSED')}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold text-xs border border-emerald-500/30 transition flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Case Resolved</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
