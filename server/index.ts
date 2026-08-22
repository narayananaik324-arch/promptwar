import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {
  analyzeItemWithGemini,
  compareItemsWithGemini,
  extractNlpSearchWithGemini,
  checkReportQualityWithGemini,
  isGeminiConfigured
} from './geminiService';
import { fallbackAnalyzeItem, fallbackCompareItems } from './fallbackMatching';
import { runAutomaticMatchingPipeline, processItemAnalysis, compareTwoReports } from './matchingService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const AUTO_NOTIFY_THRESHOLD = Number(process.env.AI_AUTO_NOTIFY_THRESHOLD) || 80;

app.use(cors());
// Allow large base64 payload for image uploads
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Health Check & Status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Smart Campus Lost & Found AI Engine',
    geminiConfigured: isGeminiConfigured(),
    autoNotifyThreshold: AUTO_NOTIFY_THRESHOLD,
    timestamp: new Date().toISOString(),
  });
});

// 1. Analyze an Item (Multimodal or Text)
app.post('/api/ai/analyze-item', async (req, res) => {
  try {
    const { title, description, category, locationName, imageBase64 } = req.body;
    if (!title && !description) {
      return res.status(400).json({ error: 'Title or description required' });
    }

    if (isGeminiConfigured()) {
      try {
        const analysis = await analyzeItemWithGemini({
          title: title || 'Item',
          description: description || '',
          category,
          locationName,
          imageBase64,
        });
        return res.json({ success: true, analysis });
      } catch (err: any) {
        console.warn('Gemini API call failed, using fallback analyzer:', err.message);
      }
    }

    const fallback = fallbackAnalyzeItem({
      title: title || 'Item',
      description: description || '',
      category,
      locationName,
    });
    return res.json({ success: true, analysis: fallback });
  } catch (error: any) {
    console.error('Error in analyze-item:', error);
    res.status(500).json({ error: 'Failed to analyze item', details: error.message });
  }
});

// 2. Compare Two Reports directly
app.post('/api/ai/compare-items', async (req, res) => {
  try {
    const { lostReport, foundReport } = req.body;
    if (!lostReport || !foundReport) {
      return res.status(400).json({ error: 'Both lostReport and foundReport are required' });
    }

    const comparison = await compareTwoReports(lostReport, foundReport);
    res.json({ success: true, comparison });
  } catch (error: any) {
    console.error('Error in compare-items:', error);
    res.status(500).json({ error: 'Failed to compare items', details: error.message });
  }
});

// 3. Central Automatic Matching Pipeline Trigger
// Triggered when a new report (FOUND or LOST) is saved
app.post('/api/matching/trigger', async (req, res) => {
  try {
    const { newReport, existingReports, existingMatches, customThreshold } = req.body;

    if (!newReport) {
      return res.status(400).json({ error: 'newReport is required' });
    }

    const threshold = typeof customThreshold === 'number' ? customThreshold : AUTO_NOTIFY_THRESHOLD;
    const reportsList = Array.isArray(existingReports) ? existingReports : [];
    const matchesList = Array.isArray(existingMatches) ? existingMatches : [];

    const result = await runAutomaticMatchingPipeline(
      newReport,
      reportsList,
      matchesList,
      threshold
    );

    res.json({
      success: true,
      reportAnalysis: result.reportAnalysis,
      matches: result.matches,
      notifications: result.notifications,
      matchesFoundCount: result.matches.length,
      notificationsSentCount: result.notifications.length,
    });
  } catch (error: any) {
    console.error('Error in matching trigger:', error);
    res.status(500).json({ error: 'Matching pipeline execution failed', details: error.message });
  }
});

// 4. AI Natural Language Search Query Extractor
app.post('/api/ai/nlp-search', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query string required' });
    }

    if (isGeminiConfigured()) {
      try {
        const extracted = await extractNlpSearchWithGemini(query);
        return res.json({ success: true, extracted });
      } catch (err: any) {
        console.warn('NLP search Gemini failed, using fallback regex parser:', err.message);
      }
    }

    // Fallback NLP parsing
    const qLower = query.toLowerCase();
    const isLost = qLower.includes('lost') || qLower.includes('missing');
    const isFound = qLower.includes('found');
    const type = isLost ? 'LOST' : isFound ? 'FOUND' : null;

    res.json({
      success: true,
      extracted: {
        keywords: query.replace(/(lost|found|missing|i|my|a|an|the|in|at|near|yesterday|today)/gi, '').trim(),
        type,
        category: null,
        colors: [],
        location: null,
      },
    });
  } catch (error: any) {
    console.error('Error in nlp-search:', error);
    res.status(500).json({ error: 'NLP search failed', details: error.message });
  }
});

// 5. Report Quality Assistant
app.post('/api/ai/quality-check', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (isGeminiConfigured()) {
      try {
        const quality = await checkReportQualityWithGemini(title || '', description || '');
        return res.json({ success: true, quality });
      } catch (err: any) {
        console.warn('Quality check Gemini failed:', err.message);
      }
    }

    const descLen = (description || '').trim().length;
    const isVague = descLen < 25;
    const suggestions = [];
    if (isVague) {
      suggestions.push('Add specific details such as brand, stickers, scratches, or unique markings.');
      suggestions.push('Specify the exact color tone or model if known.');
    }

    res.json({
      success: true,
      quality: {
        score: Math.min(100, Math.max(30, descLen * 2)),
        isVague,
        suggestions,
      },
    });
  } catch (error: any) {
    console.error('Error in quality-check:', error);
    res.status(500).json({ error: 'Quality check failed', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Smart Campus Lost & Found AI Server`);
  console.log(`📡 Listening on http://localhost:${PORT}`);
  console.log(`🤖 Gemini Status: ${isGeminiConfigured() ? 'CONFIGURED & READY' : 'NO API KEY (Using Fallback Mode)'}`);
  console.log(`🎯 Automatic Notification Threshold: ${AUTO_NOTIFY_THRESHOLD}%`);
  console.log(`====================================================`);
});
