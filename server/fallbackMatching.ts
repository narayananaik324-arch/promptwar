import { AiAnalysis, MatchLabel, MatchFactorBreakdown } from '../src/types';
import { ComparisonResult, CompareItemsInput } from './geminiService';

const KNOWN_COLORS = [
  'black', 'white', 'blue', 'navy', 'red', 'green', 'yellow', 'silver', 'grey', 'gray',
  'gold', 'pink', 'purple', 'orange', 'brown', 'matte black', 'space gray', 'rose gold'
];

const KNOWN_BRANDS = [
  'apple', 'nike', 'adidas', 'samsung', 'casio', 'dell', 'hp', 'lenovo', 'sony',
  'jbl', 'bose', 'north face', 'herschel', 'hydro flask', 'stanley', 'puma', 'anker'
];

export function fallbackAnalyzeItem(input: {
  title: string;
  description: string;
  category?: string;
  locationName?: string;
}): AiAnalysis {
  const combinedText = `${input.title} ${input.description}`.toLowerCase();

  const foundColors = KNOWN_COLORS.filter(color => combinedText.includes(color));
  const foundBrand = KNOWN_BRANDS.find(brand => combinedText.includes(brand)) || null;

  // Extract simple distinctive features based on common words
  const distinctiveFeatures: string[] = [];
  const words = combinedText.split(/\s+/);
  if (combinedText.includes('sticker')) distinctiveFeatures.push('Custom sticker mentioned');
  if (combinedText.includes('scratch') || combinedText.includes('tear') || combinedText.includes('dent')) distinctiveFeatures.push('Wear/damage noted');
  if (combinedText.includes('keychain') || combinedText.includes('lanyard')) distinctiveFeatures.push('Attached accessory');
  if (combinedText.includes('engrav')) distinctiveFeatures.push('Engraved markings');

  return {
    analysisId: `fallback_analysis_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    reportId: '',
    itemType: input.title,
    category: input.category || 'Other',
    colors: foundColors.length > 0 ? foundColors : ['unspecified'],
    brand: foundBrand,
    model: null,
    visibleText: [],
    distinctiveFeatures,
    visualCharacteristics: [input.title],
    semanticDescription: input.description.slice(0, 150),
    confidence: 0.70,
    modelUsed: 'deterministic-fallback',
    isFallback: true,
    createdAt: new Date().toISOString(),
  };
}

function calculateJaccardSimilarity(textA: string, textB: string): number {
  const tokensA = new Set(textA.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(t => t.length > 2));
  const tokensB = new Set(textB.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(t => t.length > 2));

  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  const intersection = new Set([...tokensA].filter(x => tokensB.has(x)));
  const union = new Set([...tokensA, ...tokensB]);

  return intersection.size / union.size;
}

export function fallbackCompareItems(input: CompareItemsInput): ComparisonResult {
  const lost = input.lostItem;
  const found = input.foundItem;

  const reasons: string[] = [];
  const differences: string[] = [];

  // 1. Category Matching (0 or 100)
  const categoryMatch = lost.category.toLowerCase() === found.category.toLowerCase();
  if (categoryMatch) {
    reasons.push(`Same category: ${lost.category}`);
  } else {
    differences.push(`Different reported categories (${lost.category} vs ${found.category})`);
  }

  // 2. Semantic & Title Similarity (Weight: 25%)
  const semanticSim = calculateJaccardSimilarity(
    `${lost.title} ${lost.description}`,
    `${found.title} ${found.description}`
  );
  const semanticScore = Math.round(semanticSim * 100);
  if (semanticSim > 0.4) {
    reasons.push('High descriptive and title keyword overlap');
  }

  // 3. Color & Brand Matching (Visual + Characteristics: Weight 35% + 15%)
  const lostText = `${lost.title} ${lost.description}`.toLowerCase();
  const foundText = `${found.title} ${found.description}`.toLowerCase();

  let brandMatch = false;
  for (const brand of KNOWN_BRANDS) {
    if (lostText.includes(brand) && foundText.includes(brand)) {
      brandMatch = true;
      reasons.push(`Matching brand detected: ${brand.toUpperCase()}`);
      break;
    } else if (lostText.includes(brand) && !foundText.includes(brand)) {
      differences.push(`Brand "${brand}" specifically mentioned in lost report`);
    }
  }

  let colorMatchCount = 0;
  for (const color of KNOWN_COLORS) {
    if (lostText.includes(color) && foundText.includes(color)) {
      colorMatchCount++;
      reasons.push(`Matching color: ${color}`);
    }
  }

  // Distinctive damage / features
  let featureOverlap = 0;
  const distinctKeywords = [
    'sticker', 'scratch', 'tear', 'crack', 'keychain', 'case', 'engrav', 'strap',
    'zipper', 'pattern', 'clip', 'spigen', 'airpods', 'classwiz', 'initials', 'marker', 'dent'
  ];
  for (const kw of distinctKeywords) {
    if (lostText.includes(kw) && foundText.includes(kw)) {
      featureOverlap += 25;
      reasons.push(`Matching specific feature or detail: "${kw}"`);
    }
  }

  const visualScore = Math.min(100, Math.round(
    (categoryMatch ? 30 : 0) +
    (brandMatch ? 35 : 0) +
    (colorMatchCount > 0 ? 20 : 0) +
    (semanticSim * 25) +
    (featureOverlap > 0 ? 15 : 0)
  ));

  const characteristicsScore = Math.min(100, Math.round(
    (brandMatch ? 40 : 10) +
    Math.min(50, featureOverlap) +
    (colorMatchCount * 10)
  ));

  // 4. Campus Location Match (Weight: 15%)
  let locationScore = 40;
  if (lost.locationName && found.locationName && lost.locationName.toLowerCase() === found.locationName.toLowerCase()) {
    locationScore = 95;
    reasons.push(`Exact campus location match: ${lost.locationName}`);
  } else if (lost.locationName && found.locationName) {
    differences.push(`Different locations (${lost.locationName} vs ${found.locationName})`);
  }

  // 5. Time Delta Score (Weight: 10%)
  let timeScore = 50;
  try {
    const lostDt = new Date(`${lost.date}T${lost.time || '12:00'}`);
    const foundDt = new Date(`${found.date}T${found.time || '12:00'}`);
    const diffHours = Math.abs(foundDt.getTime() - lostDt.getTime()) / (1000 * 60 * 60);

    if (diffHours <= 2) {
      timeScore = 95;
      reasons.push(`Reported within 2 hours of each other`);
    } else if (diffHours <= 24) {
      timeScore = 80;
      reasons.push(`Reported on the same day`);
    } else if (diffHours <= 72) {
      timeScore = 65;
    } else {
      timeScore = 40;
      differences.push(`Reports separated by more than 3 days`);
    }
  } catch {
    timeScore = 50;
  }

  // Calculate Weighted Score
  // Weights: Visual 35%, Semantic 25%, Characteristics 15%, Location 15%, Time 10%
  let totalScore = Math.round(
    (visualScore * 0.35) +
    (semanticScore * 0.25) +
    (characteristicsScore * 0.15) +
    (locationScore * 0.15) +
    (timeScore * 0.10)
  );

  // Conservative capping: If category doesn't match, maximum score is 35
  if (!categoryMatch) {
    totalScore = Math.min(totalScore, 35);
  }

  // If two items ONLY share a color and category without brand/distinctive overlap, cap at 68
  if (!brandMatch && featureOverlap === 0 && colorMatchCount > 0 && categoryMatch) {
    totalScore = Math.min(totalScore, 68);
  }

  totalScore = Math.max(0, Math.min(100, totalScore));

  let label: MatchLabel = 'Unlikely Match';
  if (totalScore >= 95) label = 'Very Strong Potential Match';
  else if (totalScore >= 80) label = 'Strong Potential Match';
  else if (totalScore >= 65) label = 'Possible Match';
  else if (totalScore >= 50) label = 'Weak Match';

  return {
    score: totalScore,
    label,
    reasons: reasons.length > 0 ? reasons : ['General campus item category match.'],
    differences,
    recommendation: totalScore >= 80
      ? 'Strong potential match. Ownership verification recommended.'
      : 'Review details carefully to confirm similarity.',
    factorBreakdown: {
      visualScore,
      semanticScore,
      characteristicsScore,
      locationScore,
      timeScore,
    },
    modelUsed: 'deterministic-fallback',
    isAiGenerated: false,
  };
}
