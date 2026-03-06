import { describe, it, expect, vi } from 'vitest';
import {
  canAccessAllCases,
  canManageResources,
  canManageAdminUsers,
  canViewAuditLogs,
  canAccessReport,
} from '@/lib/admin-auth';

vi.mock('@/lib/db', () => ({
  prisma: {
    caseAssignment: {
      findFirst: vi.fn().mockResolvedValue({ id: 'ca1' }),
    },
  },
}));

const createAdmin = (overrides: Partial<{ role: string; orgId: string | null }> = {}) =>
  ({
    id: 'a1',
    email: 'test@test.com',
    name: 'Test',
    role: 'NGO_STAFF',
    orgId: 'org1',
    ...overrides,
  }) as Parameters<typeof canAccessAllCases>[0];

describe('admin-auth', () => {
  describe('canAccessAllCases', () => {
    it('returns true for SUPER_ADMIN', () => {
      expect(canAccessAllCases(createAdmin({ role: 'SUPER_ADMIN' }))).toBe(true);
    });
    it('returns true when no orgId', () => {
      expect(canAccessAllCases(createAdmin({ orgId: null }))).toBe(true);
    });
    it('returns false for NGO_STAFF with orgId', () => {
      expect(canAccessAllCases(createAdmin())).toBe(false);
    });
  });

  describe('canManageResources', () => {
    it('returns true only for SUPER_ADMIN', () => {
      expect(canManageResources(createAdmin({ role: 'SUPER_ADMIN' }))).toBe(true);
      expect(canManageResources(createAdmin({ role: 'NGO_STAFF' }))).toBe(false);
      expect(canManageResources(createAdmin({ role: 'SECURITY' }))).toBe(false);
    });
  });

  describe('canManageAdminUsers', () => {
    it('returns true only for SUPER_ADMIN', () => {
      expect(canManageAdminUsers(createAdmin({ role: 'SUPER_ADMIN' }))).toBe(true);
      expect(canManageAdminUsers(createAdmin())).toBe(false);
    });
  });

  describe('canViewAuditLogs', () => {
    it('returns true only for SUPER_ADMIN', () => {
      expect(canViewAuditLogs(createAdmin({ role: 'SUPER_ADMIN' }))).toBe(true);
      expect(canViewAuditLogs(createAdmin())).toBe(false);
    });
  });

  describe('canAccessReport', () => {
    it('returns true for SUPER_ADMIN', async () => {
      const admin = createAdmin({ role: 'SUPER_ADMIN' });
      const result = await canAccessReport(admin, 'report1');
      expect(result).toBe(true);
    });
  });
});
