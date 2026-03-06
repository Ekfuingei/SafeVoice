import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit } from '@/lib/rate-limit';

// Victim checks their case with anonymous code - no auth
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { allowed } = checkRateLimit(request, 'case-lookup', 30);
  if (!allowed) {
    return NextResponse.json({ error: 'Too many lookups. Try again later.' }, { status: 429 });
  }

  const { code } = await params;
  const caseCode = code?.toUpperCase().trim();

  if (!caseCode || !caseCode.startsWith('SV-CM-')) {
    return NextResponse.json({ error: 'Invalid case code' }, { status: 400 });
  }

  const report = await prisma.report.findUnique({
    where: { caseCode },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!report) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  // Return only what victim needs - no raw content, no identifying data
  const resourceIds = report.matchedResourceIds?.split(',').filter(Boolean) ?? [];
  const resources = resourceIds.length
    ? await prisma.resource.findMany({
        where: { id: { in: resourceIds } },
      })
    : [];

  return NextResponse.json({
    caseCode: report.caseCode,
    status: report.status,
    aiResponse: report.aiResponse,
    resources: resources.map((r) => ({
      name: r.name,
      nameFr: r.nameFr,
      type: r.type,
      description: r.description,
      phone: r.phone,
      whatsapp: r.whatsapp,
      address: r.address,
      region: r.region,
      is24_7: r.is24_7,
    })),
    messages: report.messages.map((m) => ({
      content: m.content,
      createdAt: m.createdAt,
      fromNgo: !!m.fromNgoId,
    })),
  });
}
