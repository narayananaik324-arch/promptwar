/**
 * ReporterPhotoCapture.tsx
 *
 * Privacy-first face photo capture component used on both LOST and FOUND
 * report pages.
 *
 * KEY PRIVACY GUARANTEES:
 * - Camera is NEVER activated without explicit user interaction.
 * - Photo is NEVER uploaded without the user clicking "Use This Photo".
 * - Consent checkbox is required before final submission.
 * - No facial recognition, no biometrics, no identity lookup.
 * - The photo is stored only as a local data-URL / Firebase reference
 *   and is NEVER exposed on public feeds or general report cards.
 */
import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  Camera,
  Upload,
  RefreshCw,
  CheckCircle2,
  User,
  ShieldCheck,
  X,
  AlertCircle,
} from 'lucide-react';

export interface ReporterPhotoCaptureProps {
  /** Called when user confirms a photo. Receives a base64 data-URL string. */
  onPhotoConfirmed: (dataUrl: string) => void;
  /** Called when user removes / retakes the photo. */
  onPhotoRemoved: () => void;
  /** Currently confirmed photo (if any) */
  confirmedPhoto: string | null;
  /** Whether consent checkbox is checked */
  consentChecked: boolean;
  onConsentChange: (checked: boolean) => void;
  /** Label context so component can adapt wording */
  reportType: 'LOST' | 'FOUND';
}

type CaptureStep =
  | 'idle'           // Nothing captured yet – show entry buttons
  | 'requesting'     // Asking for camera permission
  | 'live'           // Live video stream visible
  | 'preview'        // Photo taken, awaiting user confirmation
  | 'confirmed'      // User clicked "Use This Photo"
  | 'denied';        // Camera permission denied – show upload fallback

const ALLOWED_MIME: Record<string, boolean> = {
  'image/jpeg': true,
  'image/jpg': true,
  'image/png': true,
  'image/webp': true,
};

export const ReporterPhotoCapture: React.FC<ReporterPhotoCaptureProps> = ({
  onPhotoConfirmed,
  onPhotoRemoved,
  confirmedPhoto,
  consentChecked,
  onConsentChange,
  reportType,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<CaptureStep>(confirmedPhoto ? 'confirmed' : 'idle');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // When confirmedPhoto prop changes externally (e.g. reset), keep step in sync
  useEffect(() => {
    if (!confirmedPhoto && step === 'confirmed') {
      setStep('idle');
      setPreviewDataUrl(null);
    }
  }, [confirmedPhoto]);

  /** Tear down the camera stream completely */
  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Clean up stream when component unmounts
  useEffect(() => () => stopStream(), [stopStream]);

  // ---------- Camera Flow ----------

  const handleTakePhotoClick = async () => {
    setValidationError(null);
    setStep('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setStep('live');
    } catch {
      stopStream();
      setStep('denied');
    }
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Mirror the image (natural selfie expectation)
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    stopStream();
    setPreviewDataUrl(dataUrl);
    setStep('preview');
  };

  const handleRetake = () => {
    setPreviewDataUrl(null);
    setStep('idle');
  };

  const handleUsePhoto = () => {
    if (!previewDataUrl) return;
    onPhotoConfirmed(previewDataUrl);
    setStep('confirmed');
  };

  // ---------- Upload Flow ----------

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setValidationError(null);

    // Validate MIME type
    if (!ALLOWED_MIME[file.type]) {
      setValidationError('Unsupported format. Please upload a JPG, PNG, or WEBP image.');
      e.target.value = '';
      return;
    }

    // Validate size (max 8 MB)
    const maxBytes = 8 * 1024 * 1024;
    if (file.size > maxBytes) {
      setValidationError('Photo must be less than 8 MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (!result) {
        setValidationError('Could not read the selected file. Please try again.');
        return;
      }
      setPreviewDataUrl(result);
      setStep('preview');
    };
    reader.onerror = () => setValidationError('File read error. Please try a different photo.');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // ---------- Remove confirmed photo ----------

  const handleRemove = () => {
    stopStream();
    setPreviewDataUrl(null);
    setStep('idle');
    onPhotoRemoved();
  };

  // ---------- Label helpers ----------

  const label = reportType === 'FOUND' ? 'Finder' : 'Reporter';
  const purposeText =
    reportType === 'FOUND'
      ? 'If this found item is matched with a lost-item report, your photo may be shown to the owner so they can identify the person who found their belonging.'
      : 'Your photo helps verify your identity as the reporter. It may be shown to a matched finder or Campus Security during verification.';

  // ---------- Render ----------

  return (
    <div className="space-y-4">
      {/* --- Section Title --- */}
      <div className="flex items-center gap-2 mb-1">
        <User className="w-4 h-4 text-campus-400" />
        <h3 className="text-sm font-bold text-slate-100">
          {label} Verification Photo
          <span className="text-rose-400 ml-1">*</span>
        </h3>
      </div>

      {/* --- Privacy Disclosure --- */}
      <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-700/80 flex items-start gap-2.5 text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-campus-400 flex-shrink-0 mt-0.5" />
        <span>
          <strong className="text-slate-200">Why we need this:</strong>{' '}
          {purposeText}{' '}
          <strong className="text-slate-300">This photo is not publicly visible</strong> and is never used for facial recognition.
        </span>
      </div>

      {/* --- IDLE: Show entry buttons --- */}
      {step === 'idle' && (
        <div className="p-6 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/60 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <button
            type="button"
            onClick={handleTakePhotoClick}
            className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl bg-campus-600/20 hover:bg-campus-600/40 border border-campus-500/40 text-campus-300 transition group"
          >
            <Camera className="w-7 h-7 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold">Take My Photo</span>
          </button>

          <span className="text-xs text-slate-500 font-semibold">OR</span>

          <button
            type="button"
            onClick={handleUploadClick}
            className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600/40 text-slate-300 transition group"
          >
            <Upload className="w-7 h-7 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold">Upload Photo</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* --- REQUESTING: Awaiting permission --- */}
      {step === 'requesting' && (
        <div className="p-6 rounded-2xl border border-slate-700 bg-slate-900/60 flex flex-col items-center gap-3 text-center">
          <Camera className="w-8 h-8 text-campus-400 animate-pulse" />
          <p className="text-xs text-slate-300">Waiting for camera permission…</p>
          <p className="text-[11px] text-slate-500">Your browser will ask you to allow camera access. This is required to take your photo.</p>
        </div>
      )}

      {/* --- LIVE: Camera preview --- */}
      {step === 'live' && (
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden bg-black border border-campus-500/40 aspect-video max-h-72">
            {/* Mirror the video for selfie */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            {/* Face guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-36 h-44 border-2 border-white/50 rounded-full" />
            </div>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center">
              <span className="px-3 py-1 rounded-full bg-black/60 text-white text-[11px] font-semibold">
                Position your face inside the frame
              </span>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex items-center gap-3 justify-center">
            <button
              type="button"
              onClick={() => { stopStream(); setStep('idle'); }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
            <button
              type="button"
              onClick={handleCapture}
              className="px-6 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition"
            >
              <Camera className="w-4 h-4" /> Capture Photo
            </button>
          </div>
        </div>
      )}

      {/* --- PREVIEW: Show captured / uploaded photo --- */}
      {step === 'preview' && previewDataUrl && (
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-video max-h-72 bg-black">
            <img
              src={previewDataUrl}
              alt="Preview"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="flex items-center gap-3 justify-center">
            <button
              type="button"
              onClick={handleRetake}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retake
            </button>
            <button
              type="button"
              onClick={handleUsePhoto}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg transition"
            >
              <CheckCircle2 className="w-4 h-4" /> Use This Photo
            </button>
          </div>
        </div>
      )}

      {/* --- CONFIRMED: Photo attached --- */}
      {step === 'confirmed' && confirmedPhoto && (
        <div className="flex items-center gap-4 p-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/30">
          <img
            src={confirmedPhoto}
            alt="Your photo"
            className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-500/60 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-xs mb-0.5">
              <CheckCircle2 className="w-4 h-4" />
              Photo Added
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Stored securely. Not publicly visible.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="text-slate-500 hover:text-rose-400 transition flex-shrink-0"
            title="Remove photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* --- DENIED: Camera permission blocked --- */}
      {step === 'denied' && (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/40 text-xs text-amber-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Camera access was not allowed.</strong> You can upload a photo instead.
            </div>
          </div>
          <button
            type="button"
            onClick={handleUploadClick}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            <Upload className="w-4 h-4" />
            Upload Photo Instead
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* --- Validation Error --- */}
      {validationError && (
        <p className="text-xs text-rose-400 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5" /> {validationError}
        </p>
      )}

      {/* --- Consent Checkbox (always visible once a photo is attached) --- */}
      {(step === 'confirmed' || step === 'preview') && (
        <label className="flex items-start gap-3 cursor-pointer p-4 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-campus-500/50 transition group">
          <input
            type="checkbox"
            checked={consentChecked}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-campus-500 flex-shrink-0"
          />
          <span className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-100">Photo Consent: </strong>
            I understand that my photo will be securely stored with this report.
            If the AI system identifies a potential match, my photo may be shown
            to <strong>the relevant matched student or Campus Security</strong> only.
            It will <strong>not</strong> be publicly displayed or used for facial recognition.
          </span>
        </label>
      )}
    </div>
  );
};
