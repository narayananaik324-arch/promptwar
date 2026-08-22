import React, { createContext, useContext, useState, useEffect } from 'react';
import { Report, Match, Claim, Conversation, Message, CampusLocation, ItemCategory, ClaimStatus } from '../types';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES, INITIAL_SEED_REPORTS } from '../lib/mockData';
import { useAuth } from './AuthContext';
import { useNotifications } from './NotificationContext';
import { triggerMatchingAPI, analyzeItemAPI } from '../lib/api';

interface ReportContextType {
  reports: Report[];
  matches: Match[];
  claims: Claim[];
  conversations: Conversation[];
  messages: Message[];
  campusLocations: CampusLocation[];
  categories: ItemCategory[];
  loading: boolean;
  submitReport: (reportData: Omit<Report, 'reportId' | 'createdAt' | 'updatedAt' | 'status' | 'userId' | 'userName' | 'userEmail'>) => Promise<{
    report: Report;
    matches: Match[];
    newMatchCount: number;
  }>;
  deleteReport: (reportId: string) => Promise<void>;
  updateReportStatus: (reportId: string, status: Report['status']) => Promise<void>;
  getReportById: (reportId: string) => Report | undefined;
  getMatchById: (matchId: string) => Match | undefined;
  getMatchesForReport: (reportId: string) => Match[];
  getUserMatches: (userId: string) => Match[];
  createClaim: (claimData: {
    lostReportId: string;
    foundReportId: string;
    finderId: string;
    finderName: string;
    matchId?: string;
    verificationAnswers: Claim['verificationAnswers'];
  }) => Promise<Claim>;
  updateClaimStatus: (claimId: string, status: ClaimStatus, adminNotes?: string) => Promise<void>;
  getClaimById: (claimId: string) => Claim | undefined;
  getUserClaims: (userId: string) => Claim[];
  getConversation: (conversationId: string) => { conversation?: Conversation; messages: Message[] };
  getOrCreateConversation: (participantIds: string[], names: Record<string, string>, relatedReportId?: string) => string;
  sendMessage: (conversationId: string, text: string) => void;
  resetToDemoData: () => void;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

const STORAGE_KEY_REPORTS = 'smart_campus_reports_v2';
const STORAGE_KEY_MATCHES = 'smart_campus_matches_v2';
const STORAGE_KEY_CLAIMS = 'smart_campus_claims_v2';
const STORAGE_KEY_CONVS = 'smart_campus_convs_v2';
const STORAGE_KEY_MSGS = 'smart_campus_msgs_v2';

export const ReportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { addNotification } = useNotifications();

  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_REPORTS);
    return saved ? JSON.parse(saved) : INITIAL_SEED_REPORTS;
  });

  const [matches, setMatches] = useState<Match[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_MATCHES);
    return saved ? JSON.parse(saved) : [];
  });

  const [claims, setClaims] = useState<Claim[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CLAIMS);
    return saved ? JSON.parse(saved) : [];
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CONVS);
    return saved ? JSON.parse(saved) : [];
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_MSGS);
    return saved ? JSON.parse(saved) : [];
  });

  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_REPORTS, JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(matches));
  }, [matches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CLAIMS, JSON.stringify(claims));
  }, [claims]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CONVS, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MSGS, JSON.stringify(messages));
  }, [messages]);

  // Core Submit Workflow: Automatically triggers AI analysis and AI Matching Pipeline
  const submitReport = async (
    reportData: Omit<Report, 'reportId' | 'createdAt' | 'updatedAt' | 'status' | 'userId' | 'userName' | 'userEmail'>
  ) => {
    setLoading(true);
    try {
      const now = new Date().toISOString();
      const reportId = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      // Step 1: AI Multimodal Analysis
      let analysis = await analyzeItemAPI({
        title: reportData.title,
        description: reportData.description,
        category: reportData.category,
        locationName: reportData.locationName,
        imageBase64: reportData.imageUrl,
      });
      analysis.reportId = reportId;

      const newReport: Report = {
        ...reportData,
        reportId,
        userId: currentUser?.userId || 'user_guest',
        userName: currentUser?.name || 'Anonymous Student',
        userEmail: currentUser?.email || 'guest@campus.edu',
        userPhoto: currentUser?.photoURL,
        status: 'ACTIVE',
        aiAnalysisId: analysis.analysisId,
        aiAnalysis: analysis,
        createdAt: now,
        updatedAt: now,
      };

      // Step 2: Trigger Central AI Automatic Matching Pipeline
      const matchPipelineResult = await triggerMatchingAPI(
        newReport,
        reports,
        matches,
        80 // Default automatic threshold
      );

      const generatedMatches = matchPipelineResult.matches || [];
      const generatedNotifications = matchPipelineResult.notifications || [];

      // If strong matches were identified, adjust report status
      if (generatedMatches.some(m => m.score >= 80)) {
        newReport.status = 'MATCH_FOUND';
      }

      // Step 3: Save Report & Matches in state
      setReports(prev => [newReport, ...prev]);

      if (generatedMatches.length > 0) {
        setMatches(prev => {
          const filtered = prev.filter(p => !generatedMatches.some(gm => gm.matchId === p.matchId));
          return [...generatedMatches, ...filtered];
        });
      }

      // Step 4: Dispatch automatic system notifications to lost item owners!
      for (const notif of generatedNotifications) {
        addNotification(notif);
      }

      return {
        report: newReport,
        matches: generatedMatches,
        newMatchCount: generatedMatches.length,
      };
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (reportId: string) => {
    setReports(prev => prev.filter(r => r.reportId !== reportId));
    setMatches(prev => prev.filter(m => m.lostReportId !== reportId && m.foundReportId !== reportId));
  };

  const updateReportStatus = async (reportId: string, status: Report['status']) => {
    setReports(prev =>
      prev.map(r => (r.reportId === reportId ? { ...r, status, updatedAt: new Date().toISOString() } : r))
    );
  };

  const getReportById = (reportId: string) => {
    return reports.find(r => r.reportId === reportId);
  };

  const getMatchById = (matchId: string) => {
    const match = matches.find(m => m.matchId === matchId);
    if (!match) return undefined;
    // Enrich with live reports
    return {
      ...match,
      lostReport: getReportById(match.lostReportId) || match.lostReport,
      foundReport: getReportById(match.foundReportId) || match.foundReport,
    };
  };

  const getMatchesForReport = (reportId: string) => {
    return matches.filter(m => m.lostReportId === reportId || m.foundReportId === reportId);
  };

  const getUserMatches = (userId: string) => {
    return matches.filter(m => m.lostUserId === userId || m.foundUserId === userId);
  };

  // Ownership Claim Lifecycle
  const createClaim = async (claimData: {
    lostReportId: string;
    foundReportId: string;
    finderId: string;
    finderName: string;
    matchId?: string;
    verificationAnswers: Claim['verificationAnswers'];
  }) => {
    const claimId = `claim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const newClaim: Claim = {
      claimId,
      lostReportId: claimData.lostReportId,
      foundReportId: claimData.foundReportId,
      matchId: claimData.matchId,
      claimantId: currentUser?.userId || 'user_claimant',
      claimantName: currentUser?.name || 'Claimant Student',
      finderId: claimData.finderId,
      finderName: claimData.finderName,
      status: 'PENDING',
      verificationAnswers: claimData.verificationAnswers,
      createdAt: now,
      updatedAt: now,
    };

    setClaims(prev => [newClaim, ...prev]);

    // Update report status to CLAIM_PENDING
    updateReportStatus(claimData.lostReportId, 'CLAIM_PENDING');
    updateReportStatus(claimData.foundReportId, 'CLAIM_PENDING');

    // Notify the finder & admin
    addNotification({
      notificationId: `notif_claim_${Date.now()}`,
      recipientUserId: claimData.finderId,
      type: 'CLAIM_UPDATE',
      title: '📋 Ownership Claim Submitted',
      message: `${currentUser?.name} has submitted an ownership claim with verification details.`,
      claimId,
      reportId: claimData.foundReportId,
      read: false,
      createdAt: now,
    });

    return newClaim;
  };

  const updateClaimStatus = async (claimId: string, status: ClaimStatus, adminNotes?: string) => {
    const now = new Date().toISOString();
    let updatedClaim: Claim | undefined;

    setClaims(prev =>
      prev.map(c => {
        if (c.claimId === claimId) {
          updatedClaim = { ...c, status, adminNotes: adminNotes || c.adminNotes, updatedAt: now };
          return updatedClaim;
        }
        return c;
      })
    );

    if (updatedClaim) {
      if (status === 'APPROVED') {
        updateReportStatus(updatedClaim.lostReportId, 'CLAIM_PENDING');
        updateReportStatus(updatedClaim.foundReportId, 'CLAIM_PENDING');
      } else if (status === 'RETURNED') {
        updateReportStatus(updatedClaim.lostReportId, 'RETURNED');
        updateReportStatus(updatedClaim.foundReportId, 'RETURNED');
      } else if (status === 'CLOSED') {
        updateReportStatus(updatedClaim.lostReportId, 'RESOLVED');
        updateReportStatus(updatedClaim.foundReportId, 'RESOLVED');
      }

      // Notify claimant of status progression
      addNotification({
        notificationId: `notif_status_${Date.now()}`,
        recipientUserId: updatedClaim.claimantId,
        type: 'CLAIM_UPDATE',
        title: `Claim Status: ${status}`,
        message: `Your ownership claim has been updated to ${status}. ${adminNotes ? `Note: ${adminNotes}` : ''}`,
        claimId,
        reportId: updatedClaim.lostReportId,
        read: false,
        createdAt: now,
      });
    }
  };

  const getClaimById = (claimId: string) => {
    return claims.find(c => c.claimId === claimId);
  };

  const getUserClaims = (userId: string) => {
    return claims.filter(c => c.claimantId === userId || c.finderId === userId);
  };

  // Safe In-App Messaging
  const getOrCreateConversation = (
    participantIds: string[],
    names: Record<string, string>,
    relatedReportId?: string
  ): string => {
    const existing = conversations.find(c =>
      participantIds.every(id => c.participantIds.includes(id)) &&
      c.participantIds.length === participantIds.length
    );

    if (existing) return existing.conversationId;

    const convId = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newConv: Conversation = {
      conversationId: convId,
      participantIds,
      participantNames: names,
      reportId: relatedReportId,
      lastMessageText: 'Conversation started.',
      lastMessageSenderId: currentUser?.userId || 'system',
      lastMessageAt: now,
      unreadCounts: {},
      createdAt: now,
    };

    setConversations(prev => [newConv, ...prev]);

    // Initial system message
    const initialMsg: Message = {
      messageId: `msg_${Date.now()}`,
      conversationId: convId,
      senderId: 'system',
      senderName: 'Smart Campus AI',
      text: '🛡️ Safe Campus Chat: Never share banking PINs, OTPs, or sensitive personal credentials.',
      isSystemMessage: true,
      createdAt: now,
    };
    setMessages(prev => [...prev, initialMsg]);

    return convId;
  };

  const getConversation = (conversationId: string) => {
    const conv = conversations.find(c => c.conversationId === conversationId);
    const msgs = messages.filter(m => m.conversationId === conversationId);
    return { conversation: conv, messages: msgs };
  };

  const sendMessage = (conversationId: string, text: string) => {
    if (!text.trim() || !currentUser) return;
    const now = new Date().toISOString();
    const newMsg: Message = {
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      conversationId,
      senderId: currentUser.userId,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      text,
      createdAt: now,
    };

    setMessages(prev => [...prev, newMsg]);

    setConversations(prev =>
      prev.map(c => {
        if (c.conversationId === conversationId) {
          return {
            ...c,
            lastMessageText: text,
            lastMessageSenderId: currentUser.userId,
            lastMessageAt: now,
          };
        }
        return c;
      })
    );

    // Notify other participants
    const conv = conversations.find(c => c.conversationId === conversationId);
    if (conv) {
      const otherUserIds = conv.participantIds.filter(id => id !== currentUser.userId);
      otherUserIds.forEach(id => {
        addNotification({
          notificationId: `notif_msg_${Date.now()}_${id}`,
          recipientUserId: id,
          type: 'NEW_MESSAGE',
          title: `New message from ${currentUser.name}`,
          message: text.slice(0, 80),
          conversationId,
          read: false,
          createdAt: now,
        });
      });
    }
  };

  const resetToDemoData = () => {
    setReports(INITIAL_SEED_REPORTS);
    setMatches([]);
    setClaims([]);
    setConversations([]);
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY_REPORTS);
    localStorage.removeItem(STORAGE_KEY_MATCHES);
    localStorage.removeItem(STORAGE_KEY_CLAIMS);
    localStorage.removeItem(STORAGE_KEY_CONVS);
    localStorage.removeItem(STORAGE_KEY_MSGS);
  };

  return (
    <ReportContext.Provider
      value={{
        reports,
        matches,
        claims,
        conversations,
        messages,
        campusLocations: CAMPUS_LOCATIONS,
        categories: ITEM_CATEGORIES,
        loading,
        submitReport,
        deleteReport,
        updateReportStatus,
        getReportById,
        getMatchById,
        getMatchesForReport,
        getUserMatches,
        createClaim,
        updateClaimStatus,
        getClaimById,
        getUserClaims,
        getConversation,
        getOrCreateConversation,
        sendMessage,
        resetToDemoData,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
};

export const useReports = () => {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReports must be used within a ReportProvider');
  }
  return context;
};
