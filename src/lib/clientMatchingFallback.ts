import { Report, Match, Notification, AiAnalysis } from '../types';
import { fallbackAnalyzeItem, fallbackCompareItems } from '../../server/fallbackMatching';

export function fallbackRunClientMatching(
  newReport: Report,
  existingReports: Report[],
  existingMatches: Match[] = [],
  threshold: number = 80
): {
  reportAnalysis: AiAnalysis;
  matches: Match[];
  notifications: Notification[];
  matchesFoundCount: number;
  notificationsSentCount: number;
} {
  let analysis: AiAnalysis;
  if (!newReport.aiAnalysis) {
    analysis = fallbackAnalyzeItem({
      title: newReport.title,
      description: newReport.description,
      category: newReport.category,
      locationName: newReport.locationName,
    });
    analysis.reportId = newReport.reportId;
    newReport.aiAnalysis = analysis;
    newReport.aiAnalysisId = analysis.analysisId;
  } else {
    analysis = newReport.aiAnalysis;
  }

  const targetType = newReport.type === 'FOUND' ? 'LOST' : 'FOUND';
  const candidateReports = existingReports.filter(r => {
    if (r.type !== targetType) return false;
    if (r.status === 'RESOLVED' || r.status === 'CANCELLED') return false;
    if (r.userId === newReport.userId) return false;
    if (r.category && newReport.category && r.category !== 'Other' && newReport.category !== 'Other') {
      if (r.category.toLowerCase() !== newReport.category.toLowerCase()) return false;
    }
    return true;
  });

  const matches: Match[] = [];
  const notifications: Notification[] = [];

  for (const candidate of candidateReports) {
    const lostReport = newReport.type === 'LOST' ? newReport : candidate;
    const foundReport = newReport.type === 'FOUND' ? newReport : candidate;

    const alreadyMatched = existingMatches.some(
      m => m.lostReportId === lostReport.reportId && m.foundReportId === foundReport.reportId
    );
    if (alreadyMatched) continue;

    const comp = fallbackCompareItems({
      lostItem: {
        title: lostReport.title,
        description: lostReport.description,
        category: lostReport.category,
        locationName: lostReport.locationName,
        date: lostReport.date,
        time: lostReport.time,
        aiAnalysis: lostReport.aiAnalysis,
      },
      foundItem: {
        title: foundReport.title,
        description: foundReport.description,
        category: foundReport.category,
        locationName: foundReport.locationName,
        date: foundReport.date,
        time: foundReport.time,
        aiAnalysis: foundReport.aiAnalysis,
      },
    });

    if (comp.score >= 50) {
      const matchId = `match_${lostReport.reportId}_${foundReport.reportId}`;
      const isStrongMatch = comp.score >= threshold;

      const match: Match = {
        matchId,
        lostReportId: lostReport.reportId,
        foundReportId: foundReport.reportId,
        lostReport,
        foundReport,
        lostUserId: lostReport.userId,
        foundUserId: foundReport.userId,
        score: comp.score,
        label: comp.label,
        reasons: comp.reasons,
        differences: comp.differences,
        recommendation: comp.recommendation,
        factorBreakdown: comp.factorBreakdown,
        status: 'ACTIVE',
        notificationSent: isStrongMatch,
        notificationSentAt: isStrongMatch ? new Date().toISOString() : undefined,
        isAiGenerated: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      matches.push(match);

      if (isStrongMatch) {
        const notif: Notification = {
          notificationId: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          recipientUserId: lostReport.userId, // Send notification directly to LOST person
          type: 'POTENTIAL_MATCH',
          title: '🤖 Potential Match Found',
          message: `Someone recently reported finding an item that may match your lost "${lostReport.title}". AI Match Confidence: ${comp.score}%.`,
          matchId: match.matchId,
          reportId: lostReport.reportId,
          read: false,
          metadata: {
            matchScore: comp.score,
            itemTitle: foundReport.title,
            locationName: foundReport.locationName,
            dateTime: `${foundReport.date} at ${foundReport.time}`,
          },
          createdAt: new Date().toISOString(),
        };

        notifications.push(notif);
      }
    }
  }

  return {
    reportAnalysis: analysis,
    matches,
    notifications,
    matchesFoundCount: matches.length,
    notificationsSentCount: notifications.length,
  };
}
