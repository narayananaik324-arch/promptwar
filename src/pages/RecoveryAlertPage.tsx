/**
 * RecoveryAlertPage.tsx
 *
 * Authorized emergency contacts & device owners can inspect recovery evidence:
 * - Camera scan photo evidence (with background scan telemetry)
 * - Background Geolocation & Campus Landmark proximity
 * - Device status, timestamp, and safe communication actions.
 */
import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Clock,
  Camera,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
  User,
  Hash,
  Bell,
  Lock,
  AlertCircle,
  MapPin,
  Compass,
  ExternalLink,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAntiTheft } from '../context/AntiTheftContext';

export const RecoveryAlertPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { currentUser } = useAuth();
  const { recoveryEvents, lostDevices, markEventReviewed } = useAntiTheft();
  const navigate = useNavigate();

  const [reviewed, setReviewed] = useState(false);

  const event = recoveryEvents.find(e => e.eventId === eventId);

  if (!event) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-slate-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-300">Recovery Event Not Found</h2>
        <p className="text-xs text-slate-400">This event does not exist or has expired.</p>
        <Link to="/" className="inline-block mt-2 px-6 py-2.5 rounded-xl bg-campus-600 text-white text-xs font-bold">
          Back to Home
        </Link>
      </div>
    );
  }

  const isOwner = currentUser?.userId === event.ownerId;
  const isAuthorizedFriend = event.notifiedFriendIds.includes(currentUser?.userId || '');
  const isAdmin = currentUser?.role === 'ADMIN';

  if (!isOwner && !isAuthorizedFriend && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <Lock className="w-12 h-12 text-slate-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-300">Access Restricted</h2>
        <p className="text-xs text-slate-400">
          You are not authorized to view this recovery event. Only the device owner and their
          selected emergency contacts can view this information.
        </p>
        <Link to="/" className="inline-block mt-2 px-6 py-2.5 rounded-xl bg-campus-600 text-white text-xs font-bold">
          Back to Home
        </Link>
      </div>
    );
  }

  const deviceMode = lostDevices.find(d => d.deviceModeId === event.deviceModeId);
  const eventTime = new Date(event.timestamp).toLocaleString();

  const handleMarkReviewed = () => {
    if (markEventReviewed) markEventReviewed(event.eventId);
    setReviewed(true);
  };

  const mapsUrl = event.location?.latitude && event.location?.longitude
    ? `https://www.google.com/maps/search/?api=1&query=${event.location.latitude},${event.location.longitude}`
    : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 font-semibold transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      {/* Alert Banner */}
      <div className="p-5 rounded-3xl bg-rose-950/50 border-2 border-rose-500/50 space-y-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-7 h-7 text-rose-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-rose-300 font-display">
              🚨 Recovery Evidence Event
            </h1>
            <p className="text-xs text-slate-400 font-mono">ID: {event.eventId}</p>
          </div>
        </div>
        <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-rose-950/60 border border-rose-800/60 text-xs text-rose-200">
          <span>
            Status:{' '}
            <strong className={`font-bold ${
              deviceMode?.status === 'ACTIVE' ? 'text-rose-300' :
              deviceMode?.status === 'RECOVERED' ? 'text-emerald-400' : 'text-slate-400'
            }`}>
              {deviceMode?.status ?? 'UNKNOWN'}
            </strong>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-campus-500/20 text-campus-300 font-mono">
            Anti-Theft Protocol
          </span>
        </div>
      </div>

      {/* Authorization badge */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/70 border border-slate-700 text-xs text-slate-400">
        <Lock className="w-3.5 h-3.5 text-campus-400 flex-shrink-0" />
        {isOwner
          ? 'You are viewing this as the device owner.'
          : 'You are authorized to view this as a designated emergency contact.'}
      </div>

      {/* Event Details Grid */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5">
        <h2 className="text-sm font-bold text-slate-100">Event Telemetry & Metadata</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
              <User className="w-3.5 h-3.5" /> Device Owner
            </div>
            <p className="text-slate-100 font-bold">{deviceMode?.ownerName ?? '—'}</p>
            <p className="text-slate-500">{deviceMode?.ownerEmail ?? '—'}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
              <Clock className="w-3.5 h-3.5" /> Event Timestamp
            </div>
            <p className="text-slate-100 font-bold">{eventTime}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
              <Hash className="w-3.5 h-3.5" /> App Event
            </div>
            <p className="text-slate-100 font-mono text-[11px]">{event.appEvent}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
              <Bell className="w-3.5 h-3.5" /> Emergency Contacts Dispatched
            </div>
            <p className="text-slate-100 font-bold">{event.notifiedFriendIds.length} contact(s)</p>
          </div>
        </div>

        {/* Custom message */}
        {deviceMode?.customMessage && (
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-700 text-xs">
            <p className="text-slate-400 font-semibold mb-1">Owner's Broadcast Message:</p>
            <p className="text-slate-200 leading-relaxed italic">"{deviceMode.customMessage}"</p>
          </div>
        )}
      </div>

      {/* BACKGROUND GEOLOCATION EVIDENCE CARD */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Background Geolocation Telemetry</span>
          </h2>
          {event.location?.campusLandmark && (
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
              Campus Fixed
            </span>
          )}
        </div>

        {event.location ? (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold">Nearest Campus Landmark:</span>
                <span className="font-bold text-slate-100 text-sm">
                  {event.location.campusLandmark || 'Campus Zone'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 text-slate-400 border-t border-slate-800/80">
                <div>
                  Coordinates: <span className="font-mono text-slate-200">{event.location.latitude.toFixed(5)}, {event.location.longitude.toFixed(5)}</span>
                </div>
                {event.location.accuracy && (
                  <div className="text-right">
                    Accuracy: <span className="text-emerald-400 font-semibold">±{Math.round(event.location.accuracy)} meters</span>
                  </div>
                )}
              </div>
            </div>

            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
              >
                <Compass className="w-3.5 h-3.5 text-campus-400" />
                <span>Open in Map View</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
            <Compass className="w-4 h-4 text-slate-500" />
            <span>Background geolocation was not permitted or was unavailable at the time of the event.</span>
          </div>
        )}
      </div>

      {/* CAMERA SCAN EVIDENCE CARD */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Camera className="w-4 h-4 text-campus-400" />
            <span>Camera Scanning Evidence</span>
          </h2>
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
            {event.cameraScanStatus || 'STREAM_PROCESSED'}
          </span>
        </div>

        {event.capturedPhotoUrl ? (
          <div className="space-y-3">
            <div
              className="rounded-2xl overflow-hidden border border-slate-700 bg-black max-h-80 select-none relative"
              onContextMenu={e => e.preventDefault()}
              style={{ userSelect: 'none' }}
            >
              <img
                src={event.capturedPhotoUrl}
                alt="Recovery evidence"
                className="w-full h-full object-cover pointer-events-none"
                draggable={false}
              />
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-[10px] font-mono text-emerald-300 flex items-center gap-1.5 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Evidence Frame Stamped • {eventTime}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-campus-400" />
              Evidence photo is restricted to authorized contacts only. Zero biometric indexing or facial recognition used.
            </p>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col items-center gap-2 text-center">
            <EyeOff className="w-8 h-8 text-slate-600" />
            <p className="text-xs font-semibold text-slate-400">No Photo Captured</p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {event.photoConsent
                ? 'Camera access was requested but frame stream did not finish capture.'
                : 'Camera permission was blocked by the browser policy.'}
            </p>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex flex-col sm:flex-row items-center gap-3 p-5 rounded-3xl bg-slate-900 border border-slate-800">
        {!isOwner && (
          <div className="flex-1 text-xs text-slate-400 leading-relaxed">
            As an authorized emergency contact, please reach out via Safe Chat or alert Campus Security with this event ID.
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/messages"
            className="px-4 py-2 rounded-xl bg-campus-600 hover:bg-campus-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            Help Owner
          </Link>
          {reviewed ? (
            <span className="px-4 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Reviewed
            </span>
          ) : (
            <button
              onClick={handleMarkReviewed}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
            >
              Mark Reviewed
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
