import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { encrypt } from '@/lib/encryption';
import { generateCaseCode } from '@/lib/case-code';
import { analyzeReport, matchResources } from '@/lib/gemini';
import { checkRateLimit } from '@/lib/rate-limit';

const ReportSchema = z.object({
  reportText: z.string().min(10).max(5000),
  incidentType: z.string().optional(),
  region: z.string().optional(),
  townOrVillage: z.string().max(200).optional(),
  quarter: z.string().max(200).optional(),
  timing: z.enum(['TODAY', 'THIS_WEEK', 'PAST']).optional().nullable(),
  contactPreference: z
    .enum(['ANONYMOUS_INBOX', 'WHATSAPP_BRIDGE', 'DIRECT', 'NONE'])
    .optional()
    .default('ANONYMOUS_INBOX'),
  directContact: z.string().optional(),
  // When using two-phase flow, pass analysis from /analyze to avoid re-running
  analysis: z.object({
    incidentType: z.string(),
    incidentTypes: z.array(z.string()),
    severity: z.string(),
    urgency: z.string(),
    language: z.string().optional(),
    region: z.string().optional(),
    isImmediateDanger: z.boolean(),
    compassionateResponse: z.string(),
    aiSummary: z.string(),
    helpNeeded: z.array(z.string()).optional(),
  }).optional(),
  matchedResourceIds: z.array(z.string()).optional(),
});

export async function POST(request: NextRequest) {
  const { allowed } = checkRateLimit(request, 'report-submit', 5);
  if (!allowed) {
    return NextResponse.json({ error: 'Too many reports. Please try again later.' }, { status: 429 });
  }
  try {
    const body = await request.json();
    const parsed = ReportSchema.parse(body);
    const {
      reportText,
      incidentType,
      region,
      townOrVillage,
      quarter,
      timing,
      contactPreference,
      directContact,
      analysis: passedAnalysis,
      matchedResourceIds: passedIds,
    } = parsed;

    if (contactPreference === 'DIRECT' && !directContact) {
      return NextResponse.json(
        { error: 'Direct contact requires a phone or WhatsApp number' },
        { status: 400 }
      );
    }

    let analysis = passedAnalysis;
    let matchedIds = passedIds;

    if (!analysis || !matchedIds) {
      const full = await analyzeReport(reportText, incidentType, region, townOrVillage, quarter);
      analysis = {
        incidentType: full.incidentType,
        incidentTypes: full.incidentTypes,
        severity: full.severity,
        urgency: full.urgency,
        language: full.language ?? undefined,
        region: full.region ?? undefined,
        isImmediateDanger: full.isImmediateDanger,
        compassionateResponse: full.compassionateResponse,
        aiSummary: full.aiSummary,
        helpNeeded: full.helpNeeded,
      };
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
      matchedIds = await matchResources(analysis as any, allResources);
    }

    const { encrypted, iv } = encrypt(reportText);

    let caseCode = generateCaseCode();
    let exists = await prisma.report.findUnique({ where: { caseCode } });
    while (exists) {
      caseCode = generateCaseCode();
      exists = await prisma.report.findUnique({ where: { caseCode } });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const encContact =
      contactPreference === 'DIRECT' && directContact ? encrypt(directContact) : null;

    if (!analysis) {
      return NextResponse.json({ error: 'Analysis required' }, { status: 500 });
    }

    const regionValue = analysis.region ?? region ?? undefined;

    await prisma.report.create({
      data: {
        caseCode,
        incidentType: analysis.incidentType as any,
        incidentTypes: analysis.incidentTypes.join(','),
        severity: analysis.severity as any,
        urgency: analysis.urgency as any,
        language: analysis.language ?? undefined,
        region: regionValue,
        townOrVillage: townOrVillage?.trim() || undefined,
        quarter: quarter?.trim() || undefined,
        timing: timing as any,
        encryptedContent: encrypted,
        iv,
        aiSummary: analysis.aiSummary,
        aiResponse: analysis.compassionateResponse,
        matchedResourceIds: matchedIds.join(','),
        contactPreference: contactPreference as any,
        directContact: encContact?.encrypted ?? null,
        directContactIv: encContact?.iv ?? null,
        status: 'NEW',
        expiresAt,
        caseAssignments: {
          create: matchedIds.slice(0, 3).map((resourceId: string) => ({
            resourceId,
            status: 'PENDING',
          })),
        },
      },
    });

    const resources = await prisma.resource.findMany({
      where: { id: { in: matchedIds } },
      orderBy: { type: 'asc' },
    });

    return NextResponse.json({
      caseCode,
      aiResponse: analysis.compassionateResponse,
      isImmediateDanger: analysis.isImmediateDanger,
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
    console.error('Report submission error:', err);
    return NextResponse.json({ error: 'Failed to submit report' }, { status: 500 });
  }
}
