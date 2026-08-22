import { GoogleGenerativeAI } from '@google/generative-ai';
import { AiAnalysis, MatchFactorBreakdown, MatchLabel } from '../src/types';

const apiKey = process.env.GEMINI_API_KEY || '';
const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

let genAI: GoogleGenerativeAI | null = null;
if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY_HERE') {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.error('Failed to initialize Google Generative AI client:', err);
  }
}

export function isGeminiConfigured(): boolean {
  return Boolean(genAI && apiKey && apiKey !== 'YOUR_GEMINI_API_KEY_HERE');
}

export interface AnalyzeItemInput {
  title: string;
  description: string;
  category?: string;
  locationName?: string;
  imageBase64?: string;
  mimeType?: string;
}

export async function analyzeItemWithGemini(input: AnalyzeItemInput): Promise<AiAnalysis> {
  if (!genAI) {
    throw new Error('Gemini API is not configured. Please set GEMINI_API_KEY in your environment.');
  }

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  });

  const prompt = `You are an expert AI lost-and-found item analyst for a university campus.
Analyze the following item details and image (if provided) to extract structured, conservative, high-accuracy characteristics.

ITEM TITLE: "${input.title}"
ITEM DESCRIPTION: "${input.description}"
DECLARED CATEGORY: "${input.category || 'Unknown'}"
CAMPUS LOCATION: "${input.locationName || 'Unknown'}"

Extract and return ONLY a valid JSON object matching this exact schema:
{
  "itemType": "precise item name (e.g. backpack, water bottle, wireless earbuds, scientific calculator, ID card)",
  "category": "standardized category (e.g. Electronics, Bags & Luggage, Cards & IDs, Accessories, Books & Stationery, Clothing, Keys, Other)",
  "colors": ["list of distinct colors visible or described, e.g. black, matte red"],
  "brand": "brand name if identified, or null",
  "model": "model number or line if identified, or null",
  "visibleText": ["any readable text, logos, names, engravings, or numbers visible or mentioned"],
  "distinctiveFeatures": ["unique identifying marks, e.g. scratch near zipper, astronaut sticker, blue lanyard, cracked bottom corner"],
  "visualCharacteristics": ["general appearance details, e.g. two main compartments, mesh side bottle pockets, padded straps"],
  "semanticDescription": "a concise 2-sentence objective summary of the item's key traits",
  "confidence": 0.95
}`;

  const contents: any[] = [prompt];

  if (input.imageBase64 && input.imageBase64.includes('base64,')) {
    const [header, data] = input.imageBase64.split('base64,');
    const detectedMime = input.mimeType || (header.includes('png') ? 'image/png' : 'image/jpeg');
    contents.push({
      inlineData: {
        data,
        mimeType: detectedMime,
      },
    });
  }

  const response = await model.generateContent(contents);
  const text = response.response.text();
  const parsed = JSON.parse(text);

  return {
    analysisId: `analysis_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    reportId: '',
    itemType: parsed.itemType || input.title,
    category: parsed.category || input.category || 'Other',
    colors: Array.isArray(parsed.colors) ? parsed.colors : [],
    brand: parsed.brand || null,
    model: parsed.model || null,
    visibleText: Array.isArray(parsed.visibleText) ? parsed.visibleText : [],
    distinctiveFeatures: Array.isArray(parsed.distinctiveFeatures) ? parsed.distinctiveFeatures : [],
    visualCharacteristics: Array.isArray(parsed.visualCharacteristics) ? parsed.visualCharacteristics : [],
    semanticDescription: parsed.semanticDescription || input.description,
    confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.85,
    modelUsed: modelName,
    isFallback: false,
    createdAt: new Date().toISOString(),
  };
}

export interface CompareItemsInput {
  lostItem: {
    title: string;
    description: string;
    category: string;
    locationName: string;
    date: string;
    time: string;
    aiAnalysis?: AiAnalysis;
    imageBase64?: string;
    mimeType?: string;
  };
  foundItem: {
    title: string;
    description: string;
    category: string;
    locationName: string;
    date: string;
    time: string;
    aiAnalysis?: AiAnalysis;
    imageBase64?: string;
    mimeType?: string;
  };
}

export interface ComparisonResult {
  score: number; // 0 - 100
  label: MatchLabel;
  reasons: string[];
  differences: string[];
  recommendation: string;
  factorBreakdown: MatchFactorBreakdown;
  modelUsed: string;
  isAiGenerated: boolean;
}

export async function compareItemsWithGemini(input: CompareItemsInput): Promise<ComparisonResult> {
  if (!genAI) {
    throw new Error('Gemini API is not configured.');
  }

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const prompt = `You are the core AI Matching Engine for Smart Campus Lost & Found.
Compare the following LOST report and FOUND report.

CRITICAL MATCHING GUIDELINES:
1. BE CONSERVATIVE: Two items sharing ONLY a generic color and broad category (e.g. two black backpacks) should NEVER get > 70% confidence without distinctive proof.
2. STRONG EVIDENCE BOOSTS SCORE: Matching brand + model + unique sticker/damage/engraving/serial number + same campus building + close time window creates 85-98% confidence.
3. CONTRADICTIONS LOWER SCORE: Different brand, incompatible color, or contradictory features must significantly lower score.
4. WEIGHTING SYSTEM:
   - Visual / Image similarity: 35%
   - Description / Semantic similarity: 25%
   - Distinctive characteristics (stickers, damage, accessories): 15%
   - Campus Location similarity: 15%
   - Time delta: 10%

LOST ITEM REPORT:
- Title: "${input.lostItem.title}"
- Description: "${input.lostItem.description}"
- Category: "${input.lostItem.category}"
- Lost Location: "${input.lostItem.locationName}"
- Lost Date/Time: "${input.lostItem.date} at ${input.lostItem.time}"
- Extracted Features: ${JSON.stringify(input.lostItem.aiAnalysis?.distinctiveFeatures || [])}
- Colors: ${JSON.stringify(input.lostItem.aiAnalysis?.colors || [])}
- Brand: "${input.lostItem.aiAnalysis?.brand || 'N/A'}"

FOUND ITEM REPORT:
- Title: "${input.foundItem.title}"
- Description: "${input.foundItem.description}"
- Category: "${input.foundItem.category}"
- Found Location: "${input.foundItem.locationName}"
- Found Date/Time: "${input.foundItem.date} at ${input.foundItem.time}"
- Extracted Features: ${JSON.stringify(input.foundItem.aiAnalysis?.distinctiveFeatures || [])}
- Colors: ${JSON.stringify(input.foundItem.aiAnalysis?.colors || [])}
- Brand: "${input.foundItem.aiAnalysis?.brand || 'N/A'}"

Return ONLY a JSON object with this exact structure:
{
  "score": 92, // Integer 0 to 100
  "label": "Strong Potential Match", // Pick one: "Very Strong Potential Match" (95-100), "Strong Potential Match" (80-94), "Possible Match" (65-79), "Weak Match" (50-64), "Unlikely Match" (0-49)
  "reasons": [
    "Same item category and Nike branding",
    "Same black color with identical zipper pull",
    "Reported found in the same Library study area within 25 minutes of loss"
  ],
  "differences": [
    "Tear on left pocket noted in lost report is not clearly visible in found report image"
  ],
  "recommendation": "High confidence potential match. Automated notification recommended.",
  "factorBreakdown": {
    "visualScore": 90,
    "semanticScore": 95,
    "characteristicsScore": 88,
    "locationScore": 95,
    "timeScore": 90
  }
}`;

  const contents: any[] = [prompt];

  if (input.lostItem.imageBase64?.includes('base64,')) {
    const [header, data] = input.lostItem.imageBase64.split('base64,');
    contents.push({
      inlineData: {
        data,
        mimeType: input.lostItem.mimeType || (header.includes('png') ? 'image/png' : 'image/jpeg'),
      },
    });
  }

  if (input.foundItem.imageBase64?.includes('base64,')) {
    const [header, data] = input.foundItem.imageBase64.split('base64,');
    contents.push({
      inlineData: {
        data,
        mimeType: input.foundItem.mimeType || (header.includes('png') ? 'image/png' : 'image/jpeg'),
      },
    });
  }

  const response = await model.generateContent(contents);
  const text = response.response.text();
  const parsed = JSON.parse(text);

  let score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));

  let label: MatchLabel = 'Unlikely Match';
  if (score >= 95) label = 'Very Strong Potential Match';
  else if (score >= 80) label = 'Strong Potential Match';
  else if (score >= 65) label = 'Possible Match';
  else if (score >= 50) label = 'Weak Match';

  return {
    score,
    label,
    reasons: Array.isArray(parsed.reasons) ? parsed.reasons : ['Items share matching characteristics.'],
    differences: Array.isArray(parsed.differences) ? parsed.differences : [],
    recommendation: parsed.recommendation || 'Please verify item details before claiming.',
    factorBreakdown: parsed.factorBreakdown || {
      visualScore: score,
      semanticScore: score,
      characteristicsScore: score,
      locationScore: 80,
      timeScore: 80,
    },
    modelUsed: modelName,
    isAiGenerated: true,
  };
}

export async function extractNlpSearchWithGemini(query: string): Promise<Record<string, any>> {
  if (!genAI) {
    throw new Error('Gemini API is not configured.');
  }

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const prompt = `Extract search filter entities from this student lost-and-found query: "${query}"

Return JSON:
{
  "keywords": "search terms without filler words",
  "category": "Electronics | Bags & Luggage | Cards & IDs | Accessories | Books & Stationery | Clothing | Keys | Other | null",
  "colors": ["extracted colors"],
  "location": "location name or null",
  "type": "LOST | FOUND | null",
  "timeFrame": "e.g. today | yesterday | this_week | null"
}`;

  const response = await model.generateContent([prompt]);
  return JSON.parse(response.response.text());
}

export async function checkReportQualityWithGemini(title: string, description: string): Promise<{
  score: number; // 0-100 quality score
  isVague: boolean;
  suggestions: string[];
}> {
  if (!genAI) {
    throw new Error('Gemini API is not configured.');
  }

  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const prompt = `Evaluate the descriptive quality of this lost/found report to ensure AI matching will work effectively:
Title: "${title}"
Description: "${description}"

If the description is too brief (e.g. "black bag", "lost phone"), suggest specific details the user can add (brand, model, stickers, scratches, case color, wallpapers, lock screens, attachments, unique contents) WITHOUT hallucinating or inventing details.

Return JSON:
{
  "score": 75,
  "isVague": false,
  "suggestions": [
    "Add the brand or logo on the backpack",
    "Mention if there are any keychains or stickers attached"
  ]
}`;

  const response = await model.generateContent([prompt]);
  return JSON.parse(response.response.text());
}
