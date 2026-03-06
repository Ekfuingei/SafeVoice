import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { createAuditLog } from '@/lib/audit';

const ReplySchema = z.object({
  content: z.string().min(1).max(2000),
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
  const { content } = ReplySchema.parse(body);

  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) {
    return NextResponse.json({ error: 'Case not found' }, { status: 404 });
  }

  // NGO staff can only reply to cases assigned to their org
  if (admin.orgId) {
    const assignment = await prisma.caseAssignment.findFirst({
      where: { reportId, resourceId: admin.orgId },
    });
    if (!assignment) {
      return NextResponse.json({ error: 'Not assigned to your organisation' }, { status: 403 });
    }
  }

  await prisma.caseMessage.create({
    data: {
      reportId,
      fromNgoId: admin.orgId ?? admin.id,
      content,
    },
  });

  await createAuditLog(admin.id, 'REPLY_TO_CASE', 'Report', reportId, { contentLength: content.length });

  return NextResponse.json({ ok: true });
}
