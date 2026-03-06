import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canManageAdminUsers } from '@/lib/admin-auth';
import { createAuditLog } from '@/lib/audit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const UpdateUserSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  role: z.enum(['SUPER_ADMIN', 'NGO_STAFF', 'SECURITY', 'GOVERNMENT', 'RESEARCHER']).optional(),
  orgId: z.string().nullable().optional(),
  password: z.string().min(8).max(100).optional(),
  deactivated: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminFromSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAdminUsers(admin)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await params;
  if (id === admin.id) {
    return NextResponse.json({ error: 'Cannot modify your own account here' }, { status: 400 });
  }

  const user = await prisma.adminUser.findUnique({ where: { id } });
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const body = await request.json();
  const data = UpdateUserSchema.parse(body);

  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.orgId !== undefined) updateData.orgId = data.orgId;
  if (data.deactivated !== undefined) {
    updateData.deactivatedAt = data.deactivated ? new Date() : null;
  }
  if (data.password) {
    updateData.passwordHash = await bcrypt.hash(data.password, 10);
  }

  await prisma.adminUser.update({
    where: { id },
    data: updateData as never,
  });

  await createAuditLog(admin.id, 'UPDATE_ADMIN_USER', 'AdminUser', id, {
    updatedFields: Object.keys(data),
  });
  return NextResponse.json({ ok: true });
}
