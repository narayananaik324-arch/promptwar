import { Report, Match, Notification, AiAnalysis } from '../src/types';
import { analyzeItemWithGemini, compareItemsWithGemini, isGeminiConfigured, ComparisonResult } from './geminiService';
import { fallbackAnalyzeItem, fallbackCompareItems } from './fallbackMatching';

export interface TriggerMatchingResult {
  reportAnalysis: AiAnalysis;
  matches: Match[];
  notifications: Notification[];
}

export async function processItemAnalysis(report: Partial<Report>): Promise<AiAnalysis> {
  const title = report.title || '';
  const description = report.description || '';
  const category = report.category;
  const locationName = report.locationName;
  const imageBase64 = report.imageUrl;

  if (isGeminiConfigured()) {
    try {
      const analysis = await analyzeItemWithGemini({
        title,
        description,
        category,
        locationName,
        imageBase64,
      });
      analysis.reportId = report.reportId || '';
      return analysis;
    } catch (err) {
      console.warn('Gemini analysis failed, falling back to deterministic analyzer:', err);
    }
  }

  const fallback = fallbackAnalyzeItem({
    title,
    description,
    category,
    locationName,
  });
  fallback.reportId = report.reportId || '';
  return fallback;
}

export async function compareTwoReports(
  lostReport: Report,
  foundReport: Report
): Promise<ComparisonResult> {
  if (isGeminiConfigured()) {
    try {
      return await compareItemsWithGemini({
        lostItem: {
          title: lostReport.title,
          description: lostReport.description,
          category: lostReport.category,
          locationName: lostReport.locationName,
          date: lostReport.date,
          time: lostReport.time,
          aiAnalysis: lostReport.aiAnalysis,
          imageBase64: lostReport.imageUrl,
        },
        foundItem: {
          title: foundReport.title,
          description: foundReport.description,
          category: foundReport.category,
          locationName: foundReport.locationName,
          date: foundReport.date,
          time: foundReport.time,
          aiAnalysis: foundReport.aiAnalysis,
          imageBase64: foundReport.imageUrl,
        },
      });
    } catch (err) {
      console.warn('Gemini comparison failed, falling back to deterministic comparison:', err);
    }
  }

  return fallbackCompareItems({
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
}

export async function runAutomaticMatchingPipeline(
  newReport: Report,
  existingReports: Report[],
  existingMatches: Match[] = [],
  threshold: number = 80
): Promise<TriggerMatchingResult> {
  // Step 1: Ensure analysis exists for new report
  let analysis = newReport.aiAnalysis;
  if (!analysis) {
    analysis = await processItemAnalysis(newReport);
    newReport.aiAnalysis = analysis;
    newReport.aiAnalysisId = analysis.analysisId;
  }

  const matches: Match[] = [];
  const notifications: Notification[] = [];

  // Step 2: Identify candidate counter-reports
  // If newReport is FOUND -> check active LOST reports
  // If newReport is LOST -> check active FOUND reports
  const targetType = newReport.type === 'FOUND' ? 'LOST' : 'FOUND';

  const candidateReports = existingReports.filter(r => {
    // Must be opposite type and not cancelled/resolved
    if (r.type !== targetType) return false;
    if (r.status === 'RESOLVED' || r.status === 'CANCELLED') return false;
    // Don't match user's own reports with themselves
    if (r.userId === newReport.userId) return false;

    // Prune completely mismatched categories if both specified
    if (r.category && newReport.category && r.category !== 'Other' && newReport.category !== 'Other') {
      if (r.category.toLowerCase() !== newReport.category.toLowerCase()) {
        return false;
      }
    }

    return true;
  });

  // Step 3: Run comparisons on candidates
  for (const candidate of candidateReports) {
    const lostReport = newReport.type === 'LOST' ? newReport : candidate;
    const foundReport = newReport.type === 'FOUND' ? newReport : candidate;

    // Check duplicate prevention
    const alreadyMatched = existingMatches.some(
      m => m.lostReportId === lostReport.reportId && m.foundReportId === foundReport.reportId
    );
    if (alreadyMatched) {
      continue;
    }

    const comp = await compareTwoReports(lostReport, foundReport);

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
        isAiGenerated: comp.isAiGenerated,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      matches.push(match);

      // Step 4: AUTOMATIC NOTIFICATION DISPATCH TO LOST PERSON
      // If the match meets or exceeds threshold, immediately create an automated system notification
      if (isStrongMatch) {
        const notif: Notification = {
          notificationId: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          recipientUserId: lostReport.userId, // Mandatory: lost person receives notification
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
  };
}
