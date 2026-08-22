import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  Bot,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { PhotoUploader } from '../components/common/PhotoUploader';
import { AIQualityTip } from '../components/common/AIQualityTip';
import { ReporterPhotoCapture } from '../components/common/ReporterPhotoCapture';
import { checkReportQualityAPI } from '../lib/api';
import { Match } from '../types';

export const ReportLostPage: React.FC = () => {
  const { campusLocations, categories, submitReport } = useReports();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Bags & Luggage');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [locationId, setLocationId] = useState(campusLocations[1]?.id || 'loc_library');
  const [specificLocation, setSpecificLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:30');

  const [submitting, setSubmitting] = useState(false);
  const [aiQuality, setAiQuality] = useState<any>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    reportId: string;
    matches: Match[];
  } | null>(null);

  // Reporter photo state
  const [reporterPhoto, setReporterPhoto] = useState<string | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);

  // Submit is gated on photo + consent
  const canSubmit = !!reporterPhoto && photoConsent && !submitting;

  const selectedLocation = campusLocations.find(l => l.id === locationId);

  // Debounced AI Quality Check
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setDescription(val);
    if (val.length > 20 && val.length % 15 === 0) {
      checkReportQualityAPI(title, val).then(res => setAiQuality(res));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reporterPhoto || !photoConsent) return;

    setSubmitting(true);
    try {
      const result = await submitReport({
        title: title.trim(),
        description: description.trim(),
        category,
        imageUrl: imageUrl || undefined,
        locationId,
        locationName: selectedLocation?.name || 'Campus Location',
        specificLocation: specificLocation.trim() || undefined,
        date,
        time,
        type: 'LOST',
        reporterPhotoUrl: reporterPhoto,
        reporterPhotoConsent: true,
        reporterPhotoConsentTimestamp: new Date().toISOString(),
      });

      setSubmittedResult({
        reportId: result.report.reportId,
        matches: result.matches,
      });
    } catch (err) {
      console.error('Failed to submit lost report:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-2">
          <FileText className="w-3.5 h-3.5" />
          <span>Step 1: File a Lost Item Report</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100 font-display">
          Report a Lost Belonging
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Provide as much detail as possible. Our AI engine will analyze your report and automatically cross-reference newly reported found items 24/7.
        </p>
      </div>

      {submittedResult ? (
        /* Post-Submission Status Screen */
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 text-center space-y-6 animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-100 font-display">
              Lost Report Saved Successfully!
            </h2>
            <p className="text-xs text-slate-400">
              Report ID: <span className="font-mono text-campus-400">{submittedResult.reportId}</span>
            </p>
          </div>

          {/* AI Immediate Scan Feedback */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-campus-400" />
                <span>AI Automated Match Scan Status</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-campus-500/20 text-campus-300 font-mono">
                Multimodal Analyzer
              </span>
            </div>

            {submittedResult.matches.length > 0 ? (
              <div className="p-3.5 rounded-xl bg-campus-500/10 border border-campus-500/30 text-xs text-campus-200 space-y-2">
                <div className="font-bold flex items-center gap-1 text-campus-300">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Potential Match Found in Existing Records! ({submittedResult.matches[0].score}% Confidence)</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  Someone recently reported finding an item with matching characteristics.
                </p>
                <div className="pt-2">
                  <Link
                    to={`/matches/${submittedResult.matches[0].matchId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-bold text-xs shadow-md transition"
                  >
                    <span>View Potential Match</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1">
                <div className="font-semibold text-slate-200 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-campus-400" />
                  <span>No strong match yet in existing found reports.</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  Don't worry! Your report is actively indexed in our AI Matching Engine. Whenever someone reports finding an item in the future, the system will automatically compare it and send you an instant in-app alert!
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-semibold text-xs shadow-lg transition"
            >
              Go to My Dashboard
            </button>
            <button
              onClick={() => {
                setSubmittedResult(null);
                setTitle('');
                setDescription('');
                setImageUrl('');
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition border border-slate-700"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      ) : (
        /* Report Form */
        <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          {/* User Persona Notice */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <div>
              Filing as: <span className="font-semibold text-slate-200">{currentUser?.name}</span> ({currentUser?.email})
            </div>
            <span className="text-[10px] text-campus-400 font-mono">Lost Person</span>
          </div>

          {/* 1. Item Photo */}
          <PhotoUploader
            value={imageUrl}
            onChange={(url) => setImageUrl(url)}
            label="Upload Item Photo (If available)"
          />

          {/* 2. Item Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Item Title / Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Black Nike Backpack, Casio Calculator..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Description & AI Quality Tip */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-200">
                Detailed Description & Unique Marks <span className="text-rose-400">*</span>
              </label>
              <span className="text-[11px] text-slate-400">Include color, brand, tears, stickers</span>
            </div>
            <textarea
              rows={3}
              required
              value={description}
              onChange={handleDescriptionChange}
              placeholder="e.g. Black Nike backpack with a small tear near the left zipper pocket and a red NASA keychain attached..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
            />
            <AIQualityTip description={description} quality={aiQuality} />
          </div>

          {/* 4. Campus Location & Specific Room */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-campus-400" />
                <span>Campus Location <span className="text-rose-400">*</span></span>
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs"
              >
                {campusLocations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.building})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                Specific Area / Floor
              </label>
              <input
                type="text"
                value={specificLocation}
                onChange={(e) => setSpecificLocation(e.target.value)}
                placeholder="e.g. 2nd floor silent study table 4..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* 5. Date & Estimated Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-campus-400" />
                <span>Date Lost <span className="text-rose-400">*</span></span>
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-campus-400" />
                <span>Approximate Time <span className="text-rose-400">*</span></span>
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs"
              />
            </div>
          </div>

          {/* Reporter Photo Capture (required) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-700/80 space-y-4">
            <ReporterPhotoCapture
              reportType="LOST"
              confirmedPhoto={reporterPhoto}
              onPhotoConfirmed={(url) => setReporterPhoto(url)}
              onPhotoRemoved={() => { setReporterPhoto(null); setPhotoConsent(false); }}
              consentChecked={photoConsent}
              onConsentChange={setPhotoConsent}
            />
          </div>

          {!reporterPhoto && (
            <p className="text-[11px] text-amber-400 flex items-center gap-1.5 -mt-2">
              ⚠ Please provide your photo before submitting.
            </p>
          )}

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              AI multimodal analysis runs upon submission
            </span>
            <button
              type="submit"
              disabled={!canSubmit}
              title={!reporterPhoto ? 'Please add your photo first' : !photoConsent ? 'Please check the consent box' : ''}
              className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg shadow-rose-900/30 transition flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Bot className="w-4 h-4 animate-spin" />
                  <span>Processing AI Analysis & Matching...</span>
                </>
              ) : (
                <>
                  <span>Submit Lost Report</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
