// Core Domain Models for Smart Campus Lost & Found

export type UserRole = 'USER' | 'ADMIN';

export interface User {
  userId: string;
  name: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  department?: string;
  studentId?: string;
  phone?: string;
  createdAt: string;
  updatedAt?: string;
}

export type ReportType = 'LOST' | 'FOUND';

export type ReportStatus =
  | 'ACTIVE'          // Open for matching
  | 'MATCH_FOUND'     // Potential match detected by AI
  | 'CLAIM_PENDING'   // Verification claim submitted
  | 'RETURNED'        // Item handed over to verified owner
  | 'RESOLVED'        // Case closed & verified
  | 'CANCELLED';      // Cancelled by owner/admin

export interface CampusLocation {
  id: string;
  name: string;
  building?: string;
  floor?: string;
  description?: string;
  icon?: string;
}

export interface ItemCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface AiAnalysis {
  analysisId: string;
  reportId: string;
  itemType: string;
  category: string;
  colors: string[];
  brand?: string | null;
  model?: string | null;
  visibleText: string[];
  distinctiveFeatures: string[];
  visualCharacteristics: string[];
  semanticDescription: string;
  confidence: number;
  modelUsed: string; // e.g. 'gemini-1.5-flash' or 'deterministic-fallback'
  isFallback?: boolean;
  createdAt: string;
}

export interface Report {
  reportId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhoto?: string;
  type: ReportType;
  title: string;
  description: string;
  category: string;
  imageUrl?: string;
  locationId: string;
  locationName: string;
  specificLocation?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: ReportStatus;
  aiAnalysisId?: string;
  aiAnalysis?: AiAnalysis;
  matchedReportIds?: string[];
  resolvedAt?: string;
  resolvedWithReportId?: string;
  createdAt: string;
  updatedAt: string;

  // --- Reporter Face Photo (both LOST and FOUND) ---
  // Stored as a data-URL or Firebase Storage reference. Never publicly exposed.
  reporterPhotoUrl?: string;
  reporterPhotoConsent?: boolean;
  reporterPhotoConsentTimestamp?: string;

  // --- Finder Identity (FOUND reports only) ---
  finderClass?: string;    // e.g. "12-A"
  finderSection?: string;  // e.g. "Science" / "A"
}

export type MatchLabel =
  | 'Very Strong Potential Match'   // 95-100%
  | 'Strong Potential Match'        // 80-94%
  | 'Possible Match'               // 65-79%
  | 'Weak Match'                   // 50-64%
  | 'Unlikely Match';              // 0-49%

export interface MatchFactorBreakdown {
  visualScore: number;       // 0-100 (Weight: 35%)
  semanticScore: number;     // 0-100 (Weight: 25%)
  characteristicsScore: number; // 0-100 (Weight: 15%)
  locationScore: number;     // 0-100 (Weight: 15%)
  timeScore: number;         // 0-100 (Weight: 10%)
}

export type MatchStatus = 'ACTIVE' | 'DISMISSED' | 'CLAIMED' | 'RESOLVED';

export interface Match {
  matchId: string;
  lostReportId: string;
  foundReportId: string;
  lostReport?: Report;
  foundReport?: Report;
  lostUserId: string;
  foundUserId: string;
  score: number; // 0 - 100
  label: MatchLabel;
  reasons: string[];
  differences: string[];
  recommendation: string;
  factorBreakdown?: MatchFactorBreakdown;
  status: MatchStatus;
  notificationSent: boolean;
  notificationSentAt?: string;
  isAiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'POTENTIAL_MATCH'
  | 'NEW_MESSAGE'
  | 'CLAIM_UPDATE'
  | 'ITEM_RETURNED'
  | 'ADMIN_NOTIFICATION';

export interface Notification {
  notificationId: string;
  recipientUserId: string;
  type: NotificationType;
  title: string;
  message: string;
  matchId?: string;
  reportId?: string;
  claimId?: string;
  conversationId?: string;
  read: boolean;
  metadata?: {
    matchScore?: number;
    itemTitle?: string;
    locationName?: string;
    dateTime?: string;
  };
  createdAt: string;
}

export type ClaimStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'RETURNED'
  | 'CLOSED';

export interface ClaimVerificationAnswers {
  distinctiveMarkings: string;
  secretDetails: string;
  contentsOrAccessories?: string;
  lossCircumstances?: string;
  serialNumberOrIdentifier?: string;
  proofImages?: string[];
}

export interface Claim {
  claimId: string;
  matchId?: string;
  lostReportId: string;
  foundReportId: string;
  claimantId: string;
  claimantName: string;
  finderId: string;
  finderName: string;
  status: ClaimStatus;
  verificationAnswers: ClaimVerificationAnswers;
  adminNotes?: string;
  finderNotes?: string;
  conversationId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  conversationId: string;
  participantIds: string[];
  participantNames: Record<string, string>;
  participantAvatars?: Record<string, string>;
  reportId?: string;
  matchId?: string;
  claimId?: string;
  lastMessageText: string;
  lastMessageSenderId: string;
  lastMessageAt: string;
  unreadCounts: Record<string, number>;
  createdAt: string;
}

export interface Message {
  messageId: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole?: UserRole;
  text: string;
  isSystemMessage?: boolean;
  attachments?: string[];
  createdAt: string;
}

export interface SearchFilter {
  query?: string;
  type?: 'ALL' | 'LOST' | 'FOUND';
  category?: string;
  locationId?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  sortBy?: 'newest' | 'oldest' | 'relevance';
}

// ─────────────────────────────────────────────
// ANTI-THEFT: Friend / Trusted-Connection System
// ─────────────────────────────────────────────

export type FriendRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';

export interface FriendRequest {
  requestId: string;
  fromUserId: string;
  fromUserName: string;
  fromUserPhoto?: string;
  toUserId: string;
  toUserName: string;
  status: FriendRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FriendConnection {
  connectionId: string;
  userId: string;        // the account this record belongs to
  friendId: string;      // the connected friend
  friendName: string;
  friendPhoto?: string;
  friendEmail: string;
  connectedAt: string;
}

// ─────────────────────────────────────────────
// ANTI-THEFT: Lost Device Mode
// ─────────────────────────────────────────────

export type LostDeviceStatus = 'ACTIVE' | 'RECOVERED' | 'DEACTIVATED';

export interface LostDeviceMode {
  deviceModeId: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  status: LostDeviceStatus;
  activatedAt: string;
  deactivatedAt?: string;
  recoveredAt?: string;
  customMessage?: string;   // e.g. "Please call 9999999 — reward offered"
}

// ─────────────────────────────────────────────
// ANTI-THEFT: Recovery Event (captured on lost device)
// ─────────────────────────────────────────────

export interface RecoveryEvent {
  eventId: string;
  deviceModeId: string;     // links to the LostDeviceMode
  ownerId: string;          // the phone owner
  capturedPhotoUrl?: string; // data-URL captured with explicit permission
  photoConsent: boolean;    // whether camera permission was granted
  cameraScanStatus?: 'CAPTURED' | 'PERMISSION_DENIED' | 'STREAM_ACTIVE' | 'BACKGROUND_SCANNED';
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    campusLandmark?: string;
    address?: string;
  };
  timestamp: string;        // ISO 8601 — time of event
  appEvent: string;         // e.g. 'APP_OPENED_IN_LOST_MODE'
  reportId?: string;        // optional link to a Lost report
  notifiedFriendIds: string[]; // which trusted friends were alerted
  createdAt: string;
}
