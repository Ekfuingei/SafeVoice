import Link from 'next/link';
import { prisma } from '@/lib/db';

async function getStats() {
  const [byType, byRegion, byStatus, total, thisMonth] = await Promise.all([
    prisma.report.groupBy({ by: ['incidentType'], _count: true }),
    prisma.report.groupBy({ by: ['region'], _count: true }),
    prisma.report.groupBy({ by: ['status'], _count: true }),
    prisma.report.count(),
    prisma.report.count({
      where: {
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
  ]);
  return { byIncidentType: byType, byRegion, byStatus, total, thisMonth };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  if (!stats) {
    return <p className="text-[var(--text-muted)]">Unable to load stats</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          Dashboard
        </h1>
        <p className="text-[var(--text-muted)] mt-1">Platform overview</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">Total reports</p>
          <p className="text-3xl font-bold text-[var(--accent)] mt-1">{stats.total}</p>
        </div>
        <div className="card p-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">This month</p>
          <p className="text-3xl font-bold text-[var(--accent)] mt-1">{stats.thisMonth}</p>
        </div>
        <div className="card p-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">Resolved</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">
            {stats.byStatus?.find((s) => s.status === 'RESOLVED')?._count ?? 0}
          </p>
        </div>
        <div className="card p-6">
          <p className="text-sm font-medium text-[var(--text-muted)]">New</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">
            {stats.byStatus?.find((s) => s.status === 'NEW')?._count ?? 0}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-[var(--text-primary)] mb-4">By incident type</h2>
          <ul className="space-y-3">
            {stats.byIncidentType?.map((x: { incidentType: string; _count: number }) => (
              <li key={x.incidentType} className="flex justify-between items-center">
                <span className="text-[var(--text-secondary)]">{x.incidentType.replace(/_/g, ' ')}</span>
                <span className="font-semibold text-[var(--accent)]">{x._count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold text-[var(--text-primary)] mb-4">By status</h2>
          <ul className="space-y-3">
            {stats.byStatus?.map((x: { status: string; _count: number }) => (
              <li key={x.status} className="flex justify-between items-center">
                <span className="text-[var(--text-secondary)]">{x.status}</span>
                <span className="font-semibold text-[var(--accent)]">{x._count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Link
        href="/admin/cases"
        className="inline-flex items-center gap-2 btn-primary"
      >
        View all cases
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
      </Link>
    </div>
  );
}
