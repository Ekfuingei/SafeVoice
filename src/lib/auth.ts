import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';

const SESSION_COOKIE = 'safevoice_admin';
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

export async function createAdminSession(adminId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, adminId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
}

export async function getAdminFromSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;
  if (!session) return null;
  return prisma.adminUser.findUnique({ where: { id: session } });
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function verifyAdminPassword(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (!admin) return null;
  if (admin.deactivatedAt) return null;
  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (ok) {
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLogin: new Date() },
    });
  }
  return ok ? admin : null;
}
