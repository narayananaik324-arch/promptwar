import React, { useState } from 'react';
import { X, ShieldCheck, AlertCircle, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { Match, Report } from '../../types';
import { useReports } from '../../context/ReportContext';

interface VerificationClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  match?: Match;
  lostReport: Report;
  foundReport: Report;
  onSuccess?: () => void;
}

export const VerificationClaimModal: React.FC<VerificationClaimModalProps> = ({
  isOpen,
  onClose,
  match,
  lostReport,
  foundReport,
  onSuccess,
}) => {
  const { createClaim } = useReports();

  const [distinctiveMarkings, setDistinctiveMarkings] = useState('');
  const [secretDetails, setSecretDetails] = useState('');
  const [contentsOrAccessories, setContentsOrAccessories] = useState('');
  const [lossCircumstances, setLossCircumstances] = useState('');
  const [serialNumberOrIdentifier, setSerialNumberOrIdentifier] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!distinctiveMarkings.trim() && !secretDetails.trim()) {
      setError('Please provide at least one distinctive marking or secret detail to verify ownership.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await createClaim({
        lostReportId: lostReport.reportId,
        foundReportId: foundReport.reportId,
        finderId: foundReport.userId,
        finderName: foundReport.userName,
        matchId: match?.matchId,
        verificationAnswers: {
          distinctiveMarkings,
          secretDetails,
          contentsOrAccessories,
          lossCircumstances,
          serialNumberOrIdentifier,
        },
      });
      setSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to submit claim.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-campus-500/20 text-campus-400 flex items-center justify-center border border-campus-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100 font-display">
                Ownership Verification Claim
              </h3>
              <p className="text-xs text-slate-400">
                Item: <span className="text-campus-400 font-semibold">{foundReport.title}</span> (Found at {foundReport.locationName})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-slate-100 font-display">
              Verification Claim Submitted!
            </h4>
            <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              The finder and campus security have been notified. You can now use the private in-app chat to coordinate a safe return handover.
            </p>
            <div className="pt-4 flex justify-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-semibold text-sm transition shadow-lg"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Caution Banner */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
              <div>
                <span className="font-bold">Proof of Ownership Required:</span> AI matches are suggestions, not proof of ownership. Provide specific details known only to the true owner (e.g. inside contents, lock screen, specific scratches, unique keychains).
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Questions Form */}
            <div className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-200 block mb-1.5 flex items-center gap-1">
                  <span>1. What distinctive markings, stickers, wear, or damage does the item have?</span>
                  <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={distinctiveMarkings}
                  onChange={(e) => setDistinctiveMarkings(e.target.value)}
                  placeholder="e.g. Small tear near the left zipper pocket, NASA sticker on the front, scratched bottom right corner..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-200 block mb-1.5 flex items-center gap-1">
                  <span>2. What was inside the item or attached to it? (Secret details)</span>
                  <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={secretDetails}
                  onChange={(e) => setSecretDetails(e.target.value)}
                  placeholder="e.g. Contains a blue spiral notebook with calculus notes, a pack of Orbit gum, red earbuds in the front pouch..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-200 block mb-1.5">
                    3. Serial Number, Initials, or Model ID (if applicable)
                  </label>
                  <input
                    type="text"
                    value={serialNumberOrIdentifier}
                    onChange={(e) => setSerialNumberOrIdentifier(e.target.value)}
                    placeholder="e.g. Initials 'AR' written on cover or serial #..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-200 block mb-1.5">
                    4. Circumstances of Loss
                  </label>
                  <input
                    type="text"
                    value={lossCircumstances}
                    onChange={(e) => setLossCircumstances(e.target.value)}
                    placeholder="e.g. Left behind on desk row 3 after physics lecture..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
                  />
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="w-3.5 h-3.5 text-campus-400" />
                <span>Submitted securely for finder and security review</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 disabled:opacity-50 text-white font-semibold text-xs transition shadow-lg flex items-center gap-1.5"
                >
                  {submitting ? (
                    <span>Submitting Claim...</span>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Submit Verification</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
