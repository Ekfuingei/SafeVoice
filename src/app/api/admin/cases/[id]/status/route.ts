import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';
import { canAccessReport } from '@/lib/admin-auth';

const StatusSchema = z.object({
  status: z.enum(['NEW', 'ASSIGNED', 'CONTACTED', 'IN_PROGRESS', 'RESOLVED', 'REFERRED']),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id: reportId } = await params;
  const canAccess = await canAccessReport(admin, reportId);
  if (!canAccess) {
    return NextResponse.json({ error: 'Not authorised to update this case' }, { status: 403 });
  }

  const body = await request.json();
  const { status } = StatusSchema.parse(body);

  await prisma.report.update({
    where: { id: reportId },
    data: { status },
  });

  await createAuditLog(admin.id, 'UPDATE_CASE_STATUS', 'Report', reportId, { status });

  return NextResponse.json({ ok: true });
}
