import { AiAnalysis, Match, Notification, Report } from '../types';
import { fallbackAnalyzeItem, fallbackCompareItems } from '../../server/fallbackMatching';
import { fallbackRunClientMatching } from './clientMatchingFallback';

export interface AIAnalyzeResponse {
  success: boolean;
  analysis: AiAnalysis;
  error?: string;
}

export interface AICompareResponse {
  success: boolean;
  comparison: {
    score: number;
    label: string;
    reasons: string[];
    differences: string[];
    recommendation: string;
    factorBreakdown: any;
    modelUsed: string;
    isAiGenerated: boolean;
  };
  error?: string;
}

export interface MatchingTriggerResponse {
  success: boolean;
  reportAnalysis: AiAnalysis;
  matches: Match[];
  notifications: Notification[];
  matchesFoundCount: number;
  notificationsSentCount: number;
  error?: string;
}

export async function analyzeItemAPI(input: {
  title: string;
  description: string;
  category?: string;
  locationName?: string;
  imageBase64?: string;
}): Promise<AiAnalysis> {
  try {
    const res = await fetch('/api/ai/analyze-item', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (res.ok) {
      const data: AIAnalyzeResponse = await res.json();
      if (data.success && data.analysis) {
        return data.analysis;
      }
    }
  } catch (err) {
    console.warn('Backend /api/ai/analyze-item unreachable, executing client-side fallback:', err);
  }

  // Graceful client fallback
  return fallbackAnalyzeItem({
    title: input.title,
    description: input.description,
    category: input.category,
    locationName: input.locationName,
  });
}

export async function triggerMatchingAPI(
  newReport: Report,
  existingReports: Report[],
  existingMatches: Match[] = [],
  customThreshold?: number
): Promise<MatchingTriggerResponse> {
  try {
    const res = await fetch('/api/matching/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newReport,
        existingReports,
        existingMatches,
        customThreshold,
      }),
    });

    if (res.ok) {
      const data: MatchingTriggerResponse = await res.json();
      if (data.success) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend /api/matching/trigger unreachable, executing client-side matching pipeline:', err);
  }

  // Client-side fallback matching pipeline
  const fallbackResult = fallbackRunClientMatching(newReport, existingReports, existingMatches, customThreshold || 80);
  return {
    success: true,
    ...fallbackResult,
  };
}

export async function checkReportQualityAPI(title: string, description: string): Promise<{
  score: number;
  isVague: boolean;
  suggestions: string[];
}> {
  try {
    const res = await fetch('/api/ai/quality-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.quality) {
        return data.quality;
      }
    }
  } catch (err) {
    // ignore
  }

  const descLen = (description || '').trim().length;
  const isVague = descLen < 25;
  const suggestions: string[] = [];
  if (isVague) {
    suggestions.push('Add specific details such as brand, stickers, scratches, or unique markings.');
    suggestions.push('Specify the exact color tone or model if known.');
  }

  return {
    score: Math.min(100, Math.max(30, descLen * 2)),
    isVague,
    suggestions,
  };
}

export async function nlpSearchAPI(query: string): Promise<{
  keywords: string;
  type?: 'LOST' | 'FOUND' | null;
  category?: string | null;
  location?: string | null;
}> {
  try {
    const res = await fetch('/api/ai/nlp-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.extracted) {
        return data.extracted;
      }
    }
  } catch (err) {
    // ignore
  }

  const qLower = query.toLowerCase();
  const isLost = qLower.includes('lost') || qLower.includes('missing');
  const isFound = qLower.includes('found');
  const type = isLost ? 'LOST' : isFound ? 'FOUND' : null;

  return {
    keywords: query.replace(/(lost|found|missing|i|my|a|an|the|in|at|near|yesterday|today)/gi, '').trim(),
    type,
    category: null,
    location: null,
  };
}
