import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * Public anonymised platform stats for transparency
 * No personal data, no case codes - aggregates only
 */
export async function GET() {
  const [total, byStatus, byType, thisMonth] = await Promise.all([
    prisma.report.count(),
    prisma.report.groupBy({ by: ['status'], _count: true }),
    prisma.report.groupBy({ by: ['incidentType'], _count: true }),
    prisma.report.count({
      where: {
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
  ]);

  const resolved = byStatus.find((s) => s.status === 'RESOLVED')?._count ?? 0;
  const inProgress = byStatus.find((s) => s.status === 'IN_PROGRESS')?._count ?? 0;
  const contacted = byStatus.find((s) => s.status === 'CONTACTED')?._count ?? 0;
  const newReports = byStatus.find((s) => s.status === 'NEW')?._count ?? 0;

  return NextResponse.json(
    {
    totalReports: total,
    thisMonth,
    resolved,
    inProgress,
    contacted,
    newReports,
    byStatus: byStatus.reduce((acc, s) => ({ ...acc, [s.status]: s._count }), {} as Record<string, number>),
    byIncidentType: byType.reduce((acc, t) => ({ ...acc, [t.incidentType]: t._count }), {} as Record<string, number>),
    lastUpdated: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}
