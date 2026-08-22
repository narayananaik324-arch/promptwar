import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Bot,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Bell,
  GraduationCap,
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { useAuth } from '../context/AuthContext';
import { PhotoUploader } from '../components/common/PhotoUploader';
import { ReporterPhotoCapture } from '../components/common/ReporterPhotoCapture';
import { Match } from '../types';

export const ReportFoundPage: React.FC = () => {
  const { campusLocations, categories, submitReport } = useReports();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Item details
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Bags & Luggage');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [locationId, setLocationId] = useState(campusLocations[1]?.id || 'loc_library');
  const [specificLocation, setSpecificLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:50');

  // Finder identity fields
  const [finderClass, setFinderClass] = useState('');
  const [finderSection, setFinderSection] = useState('');

  // Reporter photo state
  const [reporterPhoto, setReporterPhoto] = useState<string | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    reportId: string;
    matches: Match[];
  } | null>(null);

  const selectedLocation = campusLocations.find(l => l.id === locationId);

  // Submit is only enabled once photo + consent are both given
  const canSubmit = !!reporterPhoto && photoConsent && !submitting;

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
        type: 'FOUND',
        // Photo & consent fields
        reporterPhotoUrl: reporterPhoto,
        reporterPhotoConsent: true,
        reporterPhotoConsentTimestamp: new Date().toISOString(),
        // Finder identity
        finderClass: finderClass.trim() || undefined,
        finderSection: finderSection.trim() || undefined,
      });

      setSubmittedResult({
        reportId: result.report.reportId,
        matches: result.matches,
      });
    } catch (err) {
      console.error('Failed to submit found report:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2">
          <Bot className="w-3.5 h-3.5" />
          <span>Found an Item on Campus</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100 font-display">
          Report a Found Item
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Upload a photo and details. <strong className="text-campus-300">You do NOT need to search for or message the owner</strong>—our AI automatically identifies potential matches and notifies them immediately.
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
              Found Report Successfully Logged!
            </h2>
            <p className="text-xs text-slate-400">
              Thank you for helping keep campus honest and connected.
            </p>
          </div>

          {/* AI Immediate Automatic Matching Results */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 text-left space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Automated AI Matching Engine Status</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                Auto-Dispatcher Active
              </span>
            </div>

            {submittedResult.matches.length > 0 ? (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 space-y-2">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-300 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Potential Owner Automatically Identified!</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    AI matched this found item with an existing LOST report: <strong className="text-slate-100 font-semibold">"{submittedResult.matches[0].lostReport?.title}"</strong> with <strong className="text-emerald-400 font-bold">{submittedResult.matches[0].score}% Confidence</strong>.
                  </p>
                  <div className="p-2.5 rounded-lg bg-slate-900/80 border border-emerald-500/30 text-[11px] text-slate-300 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-campus-400 flex-shrink-0" />
                    <span>
                      <strong>System Action:</strong> An automated in-app notification has been dispatched to <strong>{submittedResult.matches[0].lostReport?.userName}</strong>. No manual messaging required from you!
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Link
                    to={`/matches/${submittedResult.matches[0].matchId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-bold text-xs shadow-md transition"
                  >
                    <span>View Match Intelligence</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-1.5">
                <div className="font-semibold text-slate-200 flex items-center gap-1">
                  <Bot className="w-4 h-4 text-campus-400" />
                  <span>No matching lost reports currently on file.</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  The item characteristics and photo are safely indexed in our AI system. If a student submits a matching LOST report later, the system will automatically connect both reports and alert the student.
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
                setReporterPhoto(null);
                setPhotoConsent(false);
                setFinderClass('');
                setFinderSection('');
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition border border-slate-700"
            >
              Log Another Found Item
            </button>
          </div>
        </div>
      ) : (
        /* Found Report Form */
        <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          {/* User Persona Notice */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <div>
              Reporting as: <span className="font-semibold text-slate-200">{currentUser?.name}</span> ({currentUser?.email})
            </div>
            <span className="text-[10px] text-emerald-400 font-mono">Finder</span>
          </div>

          {/* 1. Item Photo */}
          <PhotoUploader
            value={imageUrl}
            onChange={(url) => setImageUrl(url)}
            label="Upload Found Item Photo (Highly Recommended for AI Analysis)"
            required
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
                placeholder="e.g. Black Nike Backpack, Apple AirPods Pro..."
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

          {/* 3. Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">
              Description & Visible Details <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Black Nike backpack found on the study desk. Has a small tear near the left pocket..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
            />
          </div>

          {/* 4. Campus Location & Specific Spot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-campus-400" />
                <span>Campus Location Found <span className="text-rose-400">*</span></span>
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
                placeholder="e.g. Near 1st floor water dispenser..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 focus:border-campus-500 focus:ring-1 focus:ring-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* 5. Date & Time Found */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-campus-400" />
                <span>Date Found <span className="text-rose-400">*</span></span>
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
                <span>Time Found <span className="text-rose-400">*</span></span>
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

          {/* 6. Finder Identity — Class & Section */}
          <div className="space-y-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-700/80">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-campus-400" />
              <h3 className="text-sm font-bold text-slate-100">Finder Details</h3>
              <span className="text-[10px] text-slate-500 ml-auto">(Shown to matched owner only)</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Your name is already associated with your account. Providing your class and section helps the item owner and Campus Security confirm the handover.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Class</label>
                <input
                  type="text"
                  value={finderClass}
                  onChange={(e) => setFinderClass(e.target.value)}
                  placeholder="e.g. 12-A, B.Tech 3rd Year"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Section / Dept.</label>
                <input
                  type="text"
                  value={finderSection}
                  onChange={(e) => setFinderSection(e.target.value)}
                  placeholder="e.g. Science, CSE, Maths"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-campus-500 text-slate-100 text-xs placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>

          {/* 7. Finder Photo Capture (required) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-700/80 space-y-4">
            <ReporterPhotoCapture
              reportType="FOUND"
              confirmedPhoto={reporterPhoto}
              onPhotoConfirmed={(url) => setReporterPhoto(url)}
              onPhotoRemoved={() => { setReporterPhoto(null); setPhotoConsent(false); }}
              consentChecked={photoConsent}
              onConsentChange={setPhotoConsent}
            />
          </div>

          {/* Photo required warning */}
          {!reporterPhoto && (
            <p className="text-[11px] text-amber-400 flex items-center gap-1.5 -mt-2">
              ⚠ Please provide a finder photo before submitting.
            </p>
          )}

          {/* Submit Action */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              AI automatically triggers candidate comparison & owner alert
            </span>
            <button
              type="submit"
              disabled={!canSubmit}
              title={!reporterPhoto ? 'Please add your photo first' : !photoConsent ? 'Please check the consent box' : ''}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg shadow-emerald-900/30 transition flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Bot className="w-4 h-4 animate-spin" />
                  <span>Analyzing with AI & Matching Owners...</span>
                </>
              ) : (
                <>
                  <span>Submit Found Item</span>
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
