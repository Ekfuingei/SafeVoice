import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { createAuditLog } from '@/lib/audit';

// Anonymised export for donor reporting - no personal data, no case codes that could identify
export async function GET(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'csv';
  const from = searchParams.get('from'); // YYYY-MM
  const to = searchParams.get('to');

  const where: Record<string, unknown> = {};
  if (from || to) {
    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (from) {
      const [y, m] = from.split('-').map(Number);
      dateFilter.gte = new Date(y, (m || 1) - 1, 1);
    }
    if (to) {
      const [y, m] = to.split('-').map(Number);
      dateFilter.lte = new Date(y, (m || 12) - 1, 31, 23, 59, 59);
    }
    where.createdAt = dateFilter;
  }
  if (admin.orgId) {
    where.caseAssignments = { some: { resourceId: admin.orgId } };
  }

  const reports = await prisma.report.findMany({
    where,
    select: {
      incidentType: true,
      incidentTypes: true,
      severity: true,
      urgency: true,
      region: true,
      timing: true,
      status: true,
      contactPreference: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  await createAuditLog(admin.id, 'EXPORT_DATA', null, null, {
    format,
    count: reports.length,
    from,
    to,
  });

  if (format === 'json') {
    return NextResponse.json(reports, {
      headers: {
        'Content-Disposition': `attachment; filename="safevoice-export-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  }

  // CSV
  const headers = ['incidentType', 'incidentTypes', 'severity', 'urgency', 'region', 'timing', 'status', 'contactPreference', 'createdAt'];
  const rows = reports.map((r) =>
    headers.map((h) => {
      const v = (r as Record<string, unknown>)[h];
      const s = typeof v === 'string' ? v : v ? String(v) : '';
      return s.includes(',') ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="safevoice-export-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
