import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canViewAuditLogs } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canViewAuditLogs(admin)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const adminId = searchParams.get('adminId');
  const limit = Math.min(parseInt(searchParams.get('limit') || '100', 10), 500);

  const where: Record<string, unknown> = {};
  if (action) where.action = { contains: action };
  if (adminId) where.adminId = adminId;

  const logs = await prisma.auditLog.findMany({
    where,
    include: {
      admin: { select: { name: true, email: true, role: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return NextResponse.json(
    logs.map((l) => ({
      id: l.id,
      action: l.action,
      targetType: l.targetType,
      targetId: l.targetId,
      metadata: l.metadata ? JSON.parse(l.metadata) : null,
      createdAt: l.createdAt.toISOString(),
      admin: l.admin,
    }))
  );
}
