import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminPassword, createAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';
import { checkRateLimit } from '@/lib/rate-limit';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const { allowed } = checkRateLimit(request, 'admin-login', 10);
  if (!allowed) {
    return NextResponse.json({ error: 'Too many login attempts. Try again later.' }, { status: 429 });
  }
  try {
    const body = await request.json();
    const { email, password } = LoginSchema.parse(body);
    const admin = await verifyAdminPassword(email, password);
    if (!admin) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    await createAdminSession(admin.id);
    await createAuditLog(admin.id, 'LOGIN', null, null, { email: admin.email });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
