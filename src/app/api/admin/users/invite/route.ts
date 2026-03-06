import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canManageAdminUsers } from '@/lib/admin-auth';
import { createAuditLog } from '@/lib/audit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const InviteSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(200),
  role: z.enum(['SUPER_ADMIN', 'NGO_STAFF', 'SECURITY', 'GOVERNMENT', 'RESEARCHER']),
  orgId: z.string().nullable().optional(),
  temporaryPassword: z.string().min(8).max(100),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAdminUsers(admin)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json();
  const data = InviteSchema.parse(body);

  const existing = await prisma.adminUser.findUnique({ where: { email: data.email } });
  if (existing) {
    return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(data.temporaryPassword, 10);

  const user = await prisma.adminUser.create({
    data: {
      email: data.email,
      name: data.name,
      role: data.role,
      orgId: data.orgId ?? null,
      passwordHash,
    },
  });

  await createAuditLog(admin.id, 'CREATE_ADMIN_USER', 'AdminUser', user.id, {
    email: user.email,
    role: user.role,
  });
  return NextResponse.json({ ok: true, userId: user.id });
}
