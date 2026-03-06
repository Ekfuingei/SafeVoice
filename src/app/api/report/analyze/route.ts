import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { analyzeReport, matchResources } from '@/lib/gemini';
import { checkRateLimit } from '@/lib/rate-limit';

const AnalyzeSchema = z.object({
  reportText: z.string().min(10).max(5000),
  incidentType: z.string().optional(),
  region: z.string().optional(),
  townOrVillage: z.string().max(200).optional(),
  quarter: z.string().max(200).optional(),
  timing: z.enum(['TODAY', 'THIS_WEEK', 'PAST']).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const { allowed } = checkRateLimit(request, 'report-analyze', 10);
  if (!allowed) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = AnalyzeSchema.parse(body);
    const { reportText, incidentType, region, townOrVillage, quarter } = parsed;

    const analysis = await analyzeReport(reportText, incidentType, region, townOrVillage, quarter);

    const allResources = await prisma.resource.findMany({
      select: {
        id: true,
        type: true,
        region: true,
        services: true,
        languages: true,
        is24_7: true,
        name: true,
      },
    });

    const matchedIds = await matchResources(analysis, allResources);
    const resources = await prisma.resource.findMany({
      where: { id: { in: matchedIds } },
      orderBy: { type: 'asc' },
    });

    return NextResponse.json({
      analysis: {
        incidentType: analysis.incidentType,
        incidentTypes: analysis.incidentTypes,
        severity: analysis.severity,
        urgency: analysis.urgency,
        language: analysis.language,
        region: analysis.region || region,
        isImmediateDanger: analysis.isImmediateDanger,
        compassionateResponse: analysis.compassionateResponse,
        aiSummary: analysis.aiSummary,
        helpNeeded: analysis.helpNeeded,
      },
      matchedResourceIds: matchedIds,
      isImmediateDanger: analysis.isImmediateDanger,
      aiResponse: analysis.compassionateResponse,
      resources: resources.map((r) => ({
        id: r.id,
        name: r.name,
        nameFr: r.nameFr,
        type: r.type,
        description: r.description,
        descriptionFr: r.descriptionFr,
        phone: r.phone,
        whatsapp: r.whatsapp,
        address: r.address,
        region: r.region,
        city: r.city,
        is24_7: r.is24_7,
        languages: r.languages,
      })),
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error('Analyze error:', err);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
