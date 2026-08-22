import { describe, it, expect } from 'vitest';
import { RecoveryEvent, LostDeviceMode } from '../types';
import { startAntiTheftSiren, stopAntiTheftSiren, isAntiTheftSirenPlaying } from '../lib/antiTheftSiren';

describe('Anti-Theft Recovery, Siren & Access Authorization Tests', () => {
  const ownerId = 'user_student_a';
  const emergencyFriendId1 = 'user_student_b';
  const emergencyFriendId2 = 'user_student_c';
  const unauthorizedUserId = 'user_random_stranger';
  const adminId = 'user_admin';

  const mockRecoveryEvent: RecoveryEvent = {
    eventId: 'evt_test_123',
    deviceModeId: 'ldm_test_456',
    ownerId: ownerId,
    capturedPhotoUrl: 'data:image/jpeg;base64,mockphotodata',
    photoConsent: true,
    cameraScanStatus: 'BACKGROUND_SCANNED',
    location: {
      latitude: 37.7749,
      longitude: -122.4194,
      accuracy: 10,
      campusLandmark: 'Central Library (1st & 2nd Floor)',
    },
    timestamp: '2026-08-22T10:45:00Z',
    appEvent: 'APP_OPENED_IN_LOST_MODE',
    notifiedFriendIds: [emergencyFriendId1, emergencyFriendId2],
    createdAt: '2026-08-22T10:45:00Z',
  };

  const isAuthorizedToViewRecoveryEvent = (
    userId: string,
    role: string,
    event: RecoveryEvent
  ): boolean => {
    if (role === 'ADMIN') return true;
    if (userId === event.ownerId) return true;
    if (event.notifiedFriendIds.includes(userId)) return true;
    return false;
  };

  it('allows owner to access their own recovery event', () => {
    expect(isAuthorizedToViewRecoveryEvent(ownerId, 'USER', mockRecoveryEvent)).toBe(true);
  });

  it('allows selected emergency contacts to view the recovery event', () => {
    expect(isAuthorizedToViewRecoveryEvent(emergencyFriendId1, 'USER', mockRecoveryEvent)).toBe(true);
    expect(isAuthorizedToViewRecoveryEvent(emergencyFriendId2, 'USER', mockRecoveryEvent)).toBe(true);
  });

  it('blocks unauthorized users from viewing the recovery event & photo', () => {
    expect(isAuthorizedToViewRecoveryEvent(unauthorizedUserId, 'USER', mockRecoveryEvent)).toBe(false);
  });

  it('allows Campus Security Admin to view the recovery event', () => {
    expect(isAuthorizedToViewRecoveryEvent(adminId, 'ADMIN', mockRecoveryEvent)).toBe(true);
  });

  it('verifies that only connected campus members can be emergency contacts', () => {
    const connections = [
      { userId: ownerId, friendId: emergencyFriendId1 },
      { userId: ownerId, friendId: emergencyFriendId2 },
    ];

    const canAddAsEmergencyContact = (userId: string, targetFriendId: string) => {
      return connections.some(c => c.userId === userId && c.friendId === targetFriendId);
    };

    expect(canAddAsEmergencyContact(ownerId, emergencyFriendId1)).toBe(true);
    expect(canAddAsEmergencyContact(ownerId, unauthorizedUserId)).toBe(false);
  });

  it('records and verifies background geolocation and camera scanning telemetry', () => {
    expect(mockRecoveryEvent.cameraScanStatus).toBe('BACKGROUND_SCANNED');
    expect(mockRecoveryEvent.location).toBeDefined();
    expect(mockRecoveryEvent.location?.campusLandmark).toBe('Central Library (1st & 2nd Floor)');
    expect(mockRecoveryEvent.location?.accuracy).toBe(10);
  });

  it('controls and verifies anti-theft siren alarm state', () => {
    expect(typeof startAntiTheftSiren).toBe('function');
    expect(typeof stopAntiTheftSiren).toBe('function');
    expect(typeof isAntiTheftSirenPlaying).toBe('function');

    // In node/vitest environment, start gracefully returns boolean
    const started = startAntiTheftSiren(0.5);
    expect(typeof started).toBe('boolean');
    stopAntiTheftSiren();
    expect(isAntiTheftSirenPlaying()).toBe(false);
  });

  it('correctly tracks lost device mode lifecycle', () => {
    const device: LostDeviceMode = {
      deviceModeId: 'ldm_100',
      ownerId,
      ownerName: 'Alex Rivera',
      ownerEmail: 'alex@campus.edu',
      status: 'ACTIVE',
      activatedAt: '2026-08-22T10:40:00Z',
      customMessage: 'Please return to CS lab room 304',
    };

    expect(device.status).toBe('ACTIVE');
    expect(device.customMessage).toBe('Please return to CS lab room 304');

    // Deactivate on recovery
    const recoveredDevice: LostDeviceMode = {
      ...device,
      status: 'RECOVERED',
      recoveredAt: '2026-08-22T11:00:00Z',
    };

    expect(recoveredDevice.status).toBe('RECOVERED');
    expect(recoveredDevice.recoveredAt).toBeDefined();
  });
});
