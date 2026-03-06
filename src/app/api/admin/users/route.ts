import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canManageAdminUsers } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAdminUsers(admin)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const users = await prisma.adminUser.findMany({
    include: {
      _count: { select: { auditLogs: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const resources = await prisma.resource.findMany({
    where: { verifiedAt: { not: null } },
    select: { id: true, name: true, region: true },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      orgId: u.orgId,
      deactivatedAt: u.deactivatedAt?.toISOString() ?? null,
      createdAt: u.createdAt.toISOString(),
      lastLogin: u.lastLogin?.toISOString() ?? null,
      auditCount: u._count.auditLogs,
    })),
    resources,
  });
}
