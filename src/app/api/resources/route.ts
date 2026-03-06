import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Public endpoint - list verified resources (for emergency display, etc.)
export async function GET() {
  const resources = await prisma.resource.findMany({
    where: { verifiedAt: { not: null } },
    orderBy: [{ type: 'asc' }, { region: 'asc' }],
  });

  return NextResponse.json(
    resources.map((r) => ({
      id: r.id,
      name: r.name,
      nameFr: r.nameFr,
      type: r.type,
      description: r.description,
      phone: r.phone,
      whatsapp: r.whatsapp,
      region: r.region,
      city: r.city,
      is24_7: r.is24_7,
      languages: r.languages,
    }))
  );
}
