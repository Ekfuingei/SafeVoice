import { prisma } from '@/lib/db';
import type { AdminUser } from '@prisma/client';

export type AdminWithRole = AdminUser | null;

/** SUPER_ADMIN can access all; others restricted by orgId */
export function canAccessAllCases(admin: NonNullable<AdminWithRole>): boolean {
  return admin.role === 'SUPER_ADMIN' || !admin.orgId;
}

/** Only SUPER_ADMIN can manage resources and admin users */
export function canManageResources(admin: NonNullable<AdminWithRole>): boolean {
  return admin.role === 'SUPER_ADMIN';
}

export function canManageAdminUsers(admin: NonNullable<AdminWithRole>): boolean {
  return admin.role === 'SUPER_ADMIN';
}

export function canViewAuditLogs(admin: NonNullable<AdminWithRole>): boolean {
  return admin.role === 'SUPER_ADMIN';
}

/** Check if admin can access/modify a specific report */
export async function canAccessReport(
  admin: NonNullable<AdminWithRole>,
  reportId: string
): Promise<boolean> {
  if (canAccessAllCases(admin)) return true;
  if (!admin.orgId) return false;
  const assignment = await prisma.caseAssignment.findFirst({
    where: { reportId, resourceId: admin.orgId },
  });
  return !!assignment;
}
