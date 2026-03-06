import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * Data retention cleanup: clear encrypted content for reports past expiresAt.
 * Call via cron (e.g. Vercel Cron, or external scheduler) with
 * Authorization: Bearer <CRON_SECRET>.
 */
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const expired = await prisma.report.findMany({
    where: { expiresAt: { lt: now } },
    select: { id: true },
  });

  if (expired.length === 0) {
    return NextResponse.json({ ok: true, cleared: 0 });
  }

  // Clear encrypted content and IV - keep metadata for stats
  await prisma.report.updateMany({
    where: { expiresAt: { lt: now } },
    data: {
      encryptedContent: '[REDACTED]',
      iv: '[REDACTED]',
      directContact: null,
      directContactIv: null,
    },
  });

  return NextResponse.json({ ok: true, cleared: expired.length });
}
