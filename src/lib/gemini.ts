import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_LANGUAGE_LIST } from './cameroon-languages';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const INCIDENT_TYPES = [
  'GBV_DOMESTIC_VIOLENCE',
  'SEXUAL_ASSAULT_RAPE',
  'CHILD_ABUSE',
  'HUMAN_TRAFFICKING',
  'HARASSMENT_STALKING',
  'OTHER',
];

const URGENCY_LEVELS = ['PAST_INCIDENT', 'RECENT', 'ONGOING', 'IMMEDIATE_DANGER'];

const SEVERITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export interface GeminiAnalysis {
  incidentType: string;
  incidentTypes: string[];
  severity: string;
  urgency: string;
  language: string;
  region: string | null;
  isImmediateDanger: boolean;
  compassionateResponse: string;
  aiSummary: string;
  helpNeeded: string[];
}

export async function analyzeReport(
  reportText: string,
  selectedType?: string,
  region?: string,
  townOrVillage?: string,
  quarter?: string
): Promise<GeminiAnalysis> {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `You are SafeVoice Cameroon, an AI assisting survivors of gender-based violence, sexual assault, child abuse, and trafficking in Cameroon.

A survivor has submitted a report. Analyze it with compassion and strict anonymity.

REPORT (may be in ${GEMINI_LANGUAGE_LIST}):
"""
${reportText}
"""
${[region, townOrVillage, quarter].filter(Boolean).length > 0 ? `\nLOCATION (user provided): Region: ${region || 'not given'}; Town/Village: ${townOrVillage || 'not given'}; Quarter: ${quarter || 'not given'}` : ''}

Respond with a JSON object only, no markdown, with these exact keys:
{
  "incidentType": "primary type from ${INCIDENT_TYPES.join(', ')}",
  "incidentTypes": ["array of all applicable types"],
  "severity": "one of ${SEVERITY_LEVELS.join(', ')}",
  "urgency": "one of ${URGENCY_LEVELS.join(', ')}",
  "language": "detected language code: fr, en, ewondo, bulu, bassa, pidgin, fulfulde, lamso, kom, bafut, mankon, ghomala, medumba, kenyang, bakweri, giziga, mafa, gbaya, baka, etc",
  "region": "Cameroon region if mentioned or null",
  "isImmediateDanger": true/false,
  "compassionateResponse": "2-4 sentences in the SAME language as the report. Warm, trauma-informed, affirming. Start with acknowledgement. Never blame. Say things like 'What happened to you is not your fault. You were brave to report this.'",
  "aiSummary": "2-3 sentence anonymised summary for NGO - no names, no identifying details. Include incident type, key facts, what help is needed.",
  "helpNeeded": ["safety", "medical", "legal", "counselling"] - array of what they need most
}

If someone mentions weapon, locked in, "he is here", immediate threat - set isImmediateDanger true and urgency IMMEDIATE_DANGER.`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();

  // Parse JSON from response (handle markdown code blocks)
  let jsonStr = text.trim();
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```\w*\n?/, '').replace(/\n?```$/, '');
  }

  const parsed = JSON.parse(jsonStr) as GeminiAnalysis;

  // Override with user selection if provided
  if (selectedType && INCIDENT_TYPES.includes(selectedType)) {
    parsed.incidentType = selectedType;
    if (!parsed.incidentTypes.includes(selectedType)) {
      parsed.incidentTypes = [selectedType, ...parsed.incidentTypes];
    }
  }
  if (region) parsed.region = region;

  return parsed;
}

export async function matchResources(
  analysis: GeminiAnalysis,
  allResources: Array<{
    id: string;
    type: string;
    region: string;
    services: string;
    languages: string;
    is24_7: boolean;
    name: string;
  }>
): Promise<string[]> {
  // If immediate danger, prioritize 24/7 and emergency services
  if (analysis.isImmediateDanger) {
    const emergency = allResources.filter(
      (r) =>
        r.is24_7 &&
        (r.services.includes('GBV') || r.services.includes('SEXUAL') || r.type === 'POLICE')
    );
    return emergency.slice(0, 6).map((r) => r.id);
  }

  const incidentTypes = analysis.incidentTypes.map((t) =>
    t.replace(/_/g, '').toUpperCase()
  );
  const neededTypes = new Set(incidentTypes);

  const scored = allResources.map((r) => {
    let score = 0;
    const services = r.services.toUpperCase().replace(/_/g, '');

    for (const it of neededTypes) {
      if (services.includes(it)) score += 10;
    }

    // Region is critical - strongly prefer local support
    const regionMap: Record<string, string> = {
      centre: 'Centre', 'nord-ouest': 'North-West', 'north-west': 'North-West',
      'sud-ouest': 'South-West', 'south-west': 'South-West', ouest: 'West', west: 'West',
      est: 'East', east: 'East', nord: 'North', north: 'North',
      'extrême-nord': 'Far North', 'far north': 'Far North',
      adamaoua: 'Adamawa', adamawa: 'Adamawa', sud: 'South', south: 'South',
      littoral: 'Littoral',
    };
    const reportRegionNorm = regionMap[(analysis.region || '').toLowerCase()]
      || analysis.region;
    if (reportRegionNorm && (r.region === reportRegionNorm || r.region === 'All')) {
      score += 12;
    }

    // Language match - check if resource serves this language (broad matching for indigenous languages)
    const reportLang = (analysis.language || 'fr').toLowerCase();
    const resourceLangs = r.languages.toLowerCase().split(/[,\s]+/);
    const langMatch =
      resourceLangs.some((rl) => reportLang.includes(rl) || rl.includes(reportLang)) ||
      (['fr', 'french'].includes(reportLang) && resourceLangs.some((rl) => ['french', 'fr'].includes(rl))) ||
      (['en', 'english'].includes(reportLang) && resourceLangs.some((rl) => ['english', 'en'].includes(rl)));
    if (langMatch) score += 3;

    if (r.is24_7) score += 2;

    if (analysis.helpNeeded.some((h) => h === 'medical') && r.type === 'MEDICAL') score += 5;
    if (analysis.helpNeeded.some((h) => h === 'legal') && r.type === 'LEGAL') score += 5;
    if (analysis.helpNeeded.some((h) => h === 'safety') && r.type === 'NGO') score += 5;

    return { id: r.id, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((s) => s.id);
}
