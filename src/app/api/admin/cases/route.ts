import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const orgId = admin.orgId;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  // If NGO staff, filter to their org's assigned cases
  if (orgId) {
    where.caseAssignments = { some: { resourceId: orgId } };
  }

  const reports = await prisma.report.findMany({
    where,
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
      caseAssignments: { include: { resource: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  // Never expose encrypted content or direct contact to list view
  const safe = reports.map((r) => ({
    id: r.id,
    caseCode: r.caseCode,
    incidentType: r.incidentType,
    incidentTypes: r.incidentTypes,
    severity: r.severity,
    urgency: r.urgency,
    region: r.region,
    language: r.language,
    aiSummary: r.aiSummary,
    aiResponse: r.aiResponse,
    status: r.status,
    contactPreference: r.contactPreference,
    createdAt: r.createdAt,
    messages: r.messages,
    resources: r.caseAssignments.map((a) => a.resource),
    matchedResourceIds: r.matchedResourceIds?.split(',') ?? [],
  }));

  return NextResponse.json(safe);
}
