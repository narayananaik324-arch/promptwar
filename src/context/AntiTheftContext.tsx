/**
 * AntiTheftContext.tsx — v2
 *
 * Manages:
 * 1. Friend / Trusted-Connection System
 * 2. Emergency Contacts (subset of connections, with per-contact alert toggles)
 * 3. Lost Device Mode
 * 4. Recovery Events
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  FriendRequest,
  FriendConnection,
  LostDeviceMode,
  RecoveryEvent,
} from '../types';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';
import { DEMO_USERS } from '../lib/mockData';

// ─── Emergency Contact record ─────────────────────────────────────────────────
export interface EmergencyContact {
  ecId: string;
  userId: string;        // account owner
  friendId: string;
  friendName: string;
  friendEmail: string;
  alertsEnabled: boolean;
  addedAt: string;
}

// ─── Context Shape ────────────────────────────────────────────────────────────
interface AntiTheftContextType {
  // Friends
  friendRequests: FriendRequest[];
  myConnections: FriendConnection[];
  incomingRequests: FriendRequest[];
  outgoingRequests: FriendRequest[];
  sendFriendRequest: (toUserId: string, toUserName: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;
  removeFriend: (friendId: string) => void;
  blockUser: (userId: string) => void;
  isConnected: (userId: string) => boolean;
  isBlocked: (userId: string) => boolean;
  hasPendingRequest: (toUserId: string) => boolean;

  // Emergency Contacts
  emergencyContacts: EmergencyContact[];
  addEmergencyContact: (friendId: string) => void;
  removeEmergencyContact: (ecId: string) => void;
  toggleEmergencyAlerts: (ecId: string) => void;
  isEmergencyContact: (friendId: string) => boolean;

  // Lost Device Mode
  myActiveLostDevice: LostDeviceMode | null;
  lostDevices: LostDeviceMode[];
  activateLostDeviceMode: (customMessage?: string) => LostDeviceMode;
  deactivateLostDeviceMode: () => void;
  markDeviceRecovered: (deviceModeId: string) => void;
  getLostDeviceForOwner: (ownerId: string) => LostDeviceMode | null;

  // Recovery Events
  recoveryEvents: RecoveryEvent[];
  recordRecoveryEvent: (params: {
    deviceModeId: string;
    ownerId: string;
    capturedPhotoUrl?: string;
    photoConsent: boolean;
    reportId?: string;
    location?: {
      latitude: number;
      longitude: number;
      accuracy?: number;
      campusLandmark?: string;
      address?: string;
    };
    cameraScanStatus?: 'CAPTURED' | 'PERMISSION_DENIED' | 'STREAM_ACTIVE' | 'BACKGROUND_SCANNED';
  }) => RecoveryEvent;
  getRecoveryEventsForDevice: (deviceModeId: string) => RecoveryEvent[];
  markEventReviewed: (eventId: string) => void;
}

const AntiTheftContext = createContext<AntiTheftContextType | undefined>(undefined);

// ─── Storage Keys ─────────────────────────────────────────────────────────────
const KEY_REQUESTS = 'sc_friend_requests_v2';
const KEY_CONNS    = 'sc_friend_connections_v2';
const KEY_EC       = 'sc_emergency_contacts_v2';
const KEY_DEV      = 'sc_lost_devices_v2';
const KEY_EVT      = 'sc_recovery_events_v2';

// ─── Provider ─────────────────────────────────────────────────────────────────
export const AntiTheftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { addNotification } = useNotifications();

  const load = <T,>(key: string): T[] => {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  };

  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>(() => load(KEY_REQUESTS));
  const [connections, setConnections]       = useState<FriendConnection[]>(() => load(KEY_CONNS));
  const [ecList, setEcList]                 = useState<EmergencyContact[]>(() => load(KEY_EC));
  const [lostDevices, setLostDevices]       = useState<LostDeviceMode[]>(() => load(KEY_DEV));
  const [recoveryEvents, setRecoveryEvents] = useState<RecoveryEvent[]>(() => load(KEY_EVT));

  useEffect(() => { localStorage.setItem(KEY_REQUESTS, JSON.stringify(friendRequests)); }, [friendRequests]);
  useEffect(() => { localStorage.setItem(KEY_CONNS,    JSON.stringify(connections));    }, [connections]);
  useEffect(() => { localStorage.setItem(KEY_EC,       JSON.stringify(ecList));         }, [ecList]);
  useEffect(() => { localStorage.setItem(KEY_DEV,      JSON.stringify(lostDevices));    }, [lostDevices]);
  useEffect(() => { localStorage.setItem(KEY_EVT,      JSON.stringify(recoveryEvents)); }, [recoveryEvents]);

  // ─── Derived ──────────────────────────────────────────────────────────────
  const myConnections = connections.filter(c => c.userId === currentUser?.userId);

  const incomingRequests = friendRequests.filter(
    r => r.toUserId === currentUser?.userId && r.status === 'PENDING'
  );
  const outgoingRequests = friendRequests.filter(
    r => r.fromUserId === currentUser?.userId && r.status === 'PENDING'
  );

  const emergencyContacts = ecList.filter(e => e.userId === currentUser?.userId);

  const myActiveLostDevice =
    lostDevices.find(d => d.ownerId === currentUser?.userId && d.status === 'ACTIVE') ?? null;

  // ─── Friend helpers ────────────────────────────────────────────────────────
  const isConnected = useCallback(
    (userId: string) => connections.some(c => c.userId === currentUser?.userId && c.friendId === userId),
    [connections, currentUser]
  );

  const isBlocked = useCallback(
    (userId: string) =>
      friendRequests.some(
        r => r.status === 'BLOCKED' &&
          ((r.fromUserId === currentUser?.userId && r.toUserId === userId) ||
           (r.toUserId === currentUser?.userId && r.fromUserId === userId))
      ),
    [friendRequests, currentUser]
  );

  const hasPendingRequest = useCallback(
    (toUserId: string) =>
      friendRequests.some(
        r => r.fromUserId === currentUser?.userId && r.toUserId === toUserId && r.status === 'PENDING'
      ),
    [friendRequests, currentUser]
  );

  const isEmergencyContact = useCallback(
    (friendId: string) => ecList.some(e => e.userId === currentUser?.userId && e.friendId === friendId),
    [ecList, currentUser]
  );

  // ─── Friend actions ────────────────────────────────────────────────────────
  const sendFriendRequest = (toUserId: string, toUserName: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    const req: FriendRequest = {
      requestId: `req_${Date.now()}`,
      fromUserId: currentUser.userId,
      fromUserName: currentUser.name,
      fromUserPhoto: currentUser.photoURL,
      toUserId,
      toUserName,
      status: 'PENDING',
      createdAt: now,
      updatedAt: now,
    };
    setFriendRequests(prev => [req, ...prev]);
    addNotification({
      notificationId: `notif_req_${Date.now()}`,
      recipientUserId: toUserId,
      type: 'ADMIN_NOTIFICATION',
      title: '👥 New Connection Request',
      message: `${currentUser.name} wants to connect with you on Campus Network. Open Friends to accept.`,
      read: false,
      createdAt: now,
    });
  };

  const acceptFriendRequest = (requestId: string) => {
    const req = friendRequests.find(r => r.requestId === requestId);
    if (!req || !currentUser) return;
    const now = new Date().toISOString();
    setFriendRequests(prev =>
      prev.map(r => r.requestId === requestId ? { ...r, status: 'ACCEPTED', updatedAt: now } : r)
    );
    const fromUser = DEMO_USERS.find(u => u.userId === req.fromUserId);
    const connA: FriendConnection = {
      connectionId: `conn_${Date.now()}_a`,
      userId: req.fromUserId,
      friendId: req.toUserId,
      friendName: req.toUserName,
      friendPhoto: currentUser.photoURL,
      friendEmail: currentUser.email,
      connectedAt: now,
    };
    const connB: FriendConnection = {
      connectionId: `conn_${Date.now()}_b`,
      userId: req.toUserId,
      friendId: req.fromUserId,
      friendName: req.fromUserName,
      friendPhoto: req.fromUserPhoto,
      friendEmail: fromUser?.email || `${req.fromUserId}@campus.edu`,
      connectedAt: now,
    };
    setConnections(prev => [connA, connB, ...prev]);
    addNotification({
      notificationId: `notif_acc_${Date.now()}`,
      recipientUserId: req.fromUserId,
      type: 'ADMIN_NOTIFICATION',
      title: '✅ Connection Request Accepted',
      message: `${currentUser.name} accepted your connection request. You can now select each other as emergency contacts.`,
      read: false,
      createdAt: now,
    });
  };

  const rejectFriendRequest = (requestId: string) => {
    setFriendRequests(prev =>
      prev.map(r => r.requestId === requestId
        ? { ...r, status: 'REJECTED', updatedAt: new Date().toISOString() }
        : r)
    );
  };

  const removeFriend = (friendId: string) => {
    if (!currentUser) return;
    setConnections(prev =>
      prev.filter(c =>
        !((c.userId === currentUser.userId && c.friendId === friendId) ||
          (c.userId === friendId && c.friendId === currentUser.userId))
      )
    );
    // Also remove as emergency contact
    setEcList(prev =>
      prev.filter(e => !(e.userId === currentUser.userId && e.friendId === friendId))
    );
  };

  const blockUser = (userId: string) => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    setFriendRequests(prev =>
      prev.map(r => {
        if (
          (r.fromUserId === currentUser.userId && r.toUserId === userId) ||
          (r.toUserId === currentUser.userId && r.fromUserId === userId)
        ) return { ...r, status: 'BLOCKED', updatedAt: now };
        return r;
      })
    );
    removeFriend(userId);
  };

  // ─── Emergency Contacts ────────────────────────────────────────────────────
  const addEmergencyContact = (friendId: string) => {
    if (!currentUser || isEmergencyContact(friendId)) return;
    const conn = myConnections.find(c => c.friendId === friendId);
    if (!conn) return; // Must be a connection first
    const now = new Date().toISOString();
    const ec: EmergencyContact = {
      ecId: `ec_${Date.now()}`,
      userId: currentUser.userId,
      friendId,
      friendName: conn.friendName,
      friendEmail: conn.friendEmail,
      alertsEnabled: true,
      addedAt: now,
    };
    setEcList(prev => [...prev, ec]);
  };

  const removeEmergencyContact = (ecId: string) => {
    setEcList(prev => prev.filter(e => e.ecId !== ecId));
  };

  const toggleEmergencyAlerts = (ecId: string) => {
    setEcList(prev =>
      prev.map(e => e.ecId === ecId ? { ...e, alertsEnabled: !e.alertsEnabled } : e)
    );
  };

  // ─── Lost Device Mode ──────────────────────────────────────────────────────
  const getLostDeviceForOwner = (ownerId: string): LostDeviceMode | null =>
    lostDevices.find(d => d.ownerId === ownerId && d.status === 'ACTIVE') ?? null;

  const activateLostDeviceMode = (customMessage?: string): LostDeviceMode => {
    if (!currentUser) throw new Error('Must be logged in');
    const now = new Date().toISOString();

    // Deactivate previous
    setLostDevices(prev =>
      prev.map(d =>
        d.ownerId === currentUser.userId && d.status === 'ACTIVE'
          ? { ...d, status: 'DEACTIVATED', deactivatedAt: now }
          : d
      )
    );

    const device: LostDeviceMode = {
      deviceModeId: `ldm_${Date.now()}`,
      ownerId: currentUser.userId,
      ownerName: currentUser.name,
      ownerEmail: currentUser.email,
      status: 'ACTIVE',
      activatedAt: now,
      customMessage,
    };
    setLostDevices(prev => [device, ...prev]);

    // Notify enabled emergency contacts
    const enabledECs = ecList.filter(
      e => e.userId === currentUser.userId && e.alertsEnabled
    );
    enabledECs.forEach(ec => {
      addNotification({
        notificationId: `notif_ldm_${Date.now()}_${ec.friendId}`,
        recipientUserId: ec.friendId,
        type: 'ADMIN_NOTIFICATION',
        title: '🚨 LOST PHONE ALERT',
        message: `${currentUser.name} has reported their phone as lost. Time: ${new Date(now).toLocaleTimeString()}. Tap to view recovery information.`,
        reportId: device.deviceModeId,
        read: false,
        createdAt: now,
      });
    });

    return device;
  };

  const deactivateLostDeviceMode = () => {
    if (!currentUser) return;
    setLostDevices(prev =>
      prev.map(d =>
        d.ownerId === currentUser.userId && d.status === 'ACTIVE'
          ? { ...d, status: 'DEACTIVATED', deactivatedAt: new Date().toISOString() }
          : d
      )
    );
  };

  const markDeviceRecovered = (deviceModeId: string) => {
    setLostDevices(prev =>
      prev.map(d =>
        d.deviceModeId === deviceModeId
          ? { ...d, status: 'RECOVERED', recoveredAt: new Date().toISOString() }
          : d
      )
    );
  };

  // ─── Recovery Events ───────────────────────────────────────────────────────
  const recordRecoveryEvent = ({
    deviceModeId, ownerId, capturedPhotoUrl, photoConsent, reportId, location, cameraScanStatus,
  }: {
    deviceModeId: string; ownerId: string;
    capturedPhotoUrl?: string; photoConsent: boolean; reportId?: string;
    location?: {
      latitude: number;
      longitude: number;
      accuracy?: number;
      campusLandmark?: string;
      address?: string;
    };
    cameraScanStatus?: 'CAPTURED' | 'PERMISSION_DENIED' | 'STREAM_ACTIVE' | 'BACKGROUND_SCANNED';
  }): RecoveryEvent => {
    const now = new Date().toISOString();

    // Gather authorized viewers: the owner + enabled emergency contacts of the owner
    const ownerECs = ecList.filter(e => e.userId === ownerId && e.alertsEnabled);
    const notifiedIds = ownerECs.map(e => e.friendId);

    const event: RecoveryEvent = {
      eventId: `evt_${Date.now()}`,
      deviceModeId,
      ownerId,
      capturedPhotoUrl,
      photoConsent,
      cameraScanStatus: cameraScanStatus || (capturedPhotoUrl ? 'CAPTURED' : photoConsent ? 'STREAM_ACTIVE' : 'PERMISSION_DENIED'),
      location,
      timestamp: now,
      appEvent: 'APP_OPENED_IN_LOST_MODE',
      reportId,
      notifiedFriendIds: notifiedIds,
      createdAt: now,
    };
    setRecoveryEvents(prev => [event, ...prev]);

    const locationText = location?.campusLandmark
      ? ` 📍 Near ${location.campusLandmark}`
      : location?.latitude
      ? ` 📍 Coords: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
      : '';

    // Notify trusted emergency contacts
    notifiedIds.forEach(friendId => {
      addNotification({
        notificationId: `notif_evt_${Date.now()}_${friendId}`,
        recipientUserId: friendId,
        type: 'ADMIN_NOTIFICATION',
        title: capturedPhotoUrl
          ? '🚨 URGENT: Recovery Photo Captured'
          : '🚨 Recovery Event Detected',
        message: capturedPhotoUrl
          ? `A recovery photo was captured on your friend's lost device at ${new Date(now).toLocaleTimeString()}.${locationText} Tap to view.`
          : `A recovery event occurred on your friend's lost device at ${new Date(now).toLocaleTimeString()}.${locationText}`,
        reportId: event.eventId,
        read: false,
        createdAt: now,
      });
    });

    return event;
  };

  const getRecoveryEventsForDevice = (deviceModeId: string) =>
    recoveryEvents.filter(e => e.deviceModeId === deviceModeId);

  const markEventReviewed = (eventId: string) => {
    // Could store reviewed state — for now just a no-op hook for components to call
    // In a real app this would update a Firestore field
    console.info('[AntiTheft] Event reviewed:', eventId);
  };

  // ─── Provider Value ────────────────────────────────────────────────────────
  return (
    <AntiTheftContext.Provider value={{
      friendRequests, myConnections, incomingRequests, outgoingRequests,
      sendFriendRequest, acceptFriendRequest, rejectFriendRequest,
      removeFriend, blockUser, isConnected, isBlocked, hasPendingRequest,
      emergencyContacts, addEmergencyContact, removeEmergencyContact,
      toggleEmergencyAlerts, isEmergencyContact,
      myActiveLostDevice, lostDevices,
      activateLostDeviceMode, deactivateLostDeviceMode, markDeviceRecovered,
      getLostDeviceForOwner,
      recoveryEvents, recordRecoveryEvent, getRecoveryEventsForDevice, markEventReviewed,
    }}>
      {children}
    </AntiTheftContext.Provider>
  );
};

export const useAntiTheft = () => {
  const ctx = useContext(AntiTheftContext);
  if (!ctx) throw new Error('useAntiTheft must be inside AntiTheftProvider');
  return ctx;
};
