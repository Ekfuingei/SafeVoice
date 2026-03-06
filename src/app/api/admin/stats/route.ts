import { NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [byType, byRegion, byStatus, total, thisMonth] = await Promise.all([
    prisma.report.groupBy({ by: ['incidentType'], _count: true }),
    prisma.report.groupBy({ by: ['region'], _count: true }),
    prisma.report.groupBy({ by: ['status'], _count: true }),
    prisma.report.count(),
    prisma.report.count({
      where: {
        createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
      },
    }),
  ]);

  return NextResponse.json({
    total,
    thisMonth,
    byIncidentType: byType,
    byRegion: byRegion.filter((r) => r.region),
    byStatus,
  });
}
