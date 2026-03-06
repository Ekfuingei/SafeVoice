import { Suspense } from 'react';
import { prisma } from '@/lib/db';
import { getAdminFromSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CaseList from '@/components/admin/CaseList';
import CaseFilters from '@/components/admin/CaseFilters';

export default async function AdminCasesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; region?: string; type?: string; q?: string }>;
}) {
  const admin = await getAdminFromSession();
  if (!admin) redirect('/admin/login');

  const params = await searchParams;
  const { status, region, type, q } = params;

  const where: Record<string, unknown> = {};
  if (admin.orgId) {
    where.caseAssignments = { some: { resourceId: admin.orgId } };
  }
  if (status) where.status = status;
  if (region) where.region = region;
  if (type) where.incidentType = type;
  if (q?.trim()) {
    const term = q.trim();
    where.OR = [
      { caseCode: { contains: term.toUpperCase() } },
      { aiSummary: { contains: term } },
    ];
  }

  const [reports, allResources] = await Promise.all([
    prisma.report.findMany({
      where,
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        caseAssignments: { include: { resource: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.resource.findMany({
      where: { verifiedAt: { not: null } },
      select: { id: true, name: true, type: true, region: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const cases = reports.map((r) => ({
    id: r.id,
    caseCode: r.caseCode,
    incidentType: r.incidentType,
    severity: r.severity,
    urgency: r.urgency,
    region: r.region,
    townOrVillage: r.townOrVillage,
    quarter: r.quarter,
    aiSummary: r.aiSummary,
    status: r.status,
    contactPreference: r.contactPreference,
    createdAt: r.createdAt.toISOString(),
    messages: r.messages.map((m) => ({
      content: m.content,
      createdAt: m.createdAt.toISOString(),
    })),
    resources: r.caseAssignments.map((a) => a.resource),
  }));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
            Cases
          </h1>
          <p className="text-[var(--text-muted)] mt-1">{cases.length} cases</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Suspense fallback={null}>
            <CaseFilters currentParams={params} />
          </Suspense>
          <a
            href="/api/admin/export?format=csv"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-[var(--border)] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-warm)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export CSV
          </a>
        </div>
      </div>
      <CaseList cases={cases} allResources={allResources} />
    </div>
  );
}
