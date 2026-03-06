import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const ReferSchema = z.object({
  resourceId: z.string().min(1),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: reportId } = await params;
  const body = await request.json();
  const { resourceId } = ReferSchema.parse(body);

  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  if (admin.orgId) {
    const assignment = await prisma.caseAssignment.findFirst({
      where: { reportId, resourceId: admin.orgId },
    });
    if (!assignment) {
      return NextResponse.json({ error: 'Not assigned to your organisation' }, { status: 403 });
    }
  }

  const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
  if (!resource) {
    return NextResponse.json({ error: 'Organisation not found' }, { status: 404 });
  }

  const existing = await prisma.caseAssignment.findUnique({
    where: { reportId_resourceId: { reportId, resourceId } },
  });
  if (existing) {
    return NextResponse.json({ error: 'Already assigned to this organisation' }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.caseAssignment.create({
      data: { reportId, resourceId, status: 'PENDING' },
    }),
    prisma.report.update({
      where: { id: reportId },
      data: { status: 'REFERRED' },
    }),
  ]);

  await createAuditLog(admin.id, 'REFER_CASE', 'Report', reportId, {
    referredTo: resourceId,
    orgName: resource.name,
  });

  return NextResponse.json({ ok: true });
}
