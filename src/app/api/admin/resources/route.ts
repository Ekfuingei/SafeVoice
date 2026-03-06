import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canManageResources } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!canManageResources(admin)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const resources = await prisma.resource.findMany({
    orderBy: [{ type: 'asc' }, { name: 'asc' }],
  });

  return NextResponse.json(
    resources.map((r) => ({
      id: r.id,
      name: r.name,
      nameFr: r.nameFr,
      type: r.type,
      description: r.description,
      descriptionFr: r.descriptionFr,
      phone: r.phone,
      whatsapp: r.whatsapp,
      email: r.email,
      address: r.address,
      region: r.region,
      city: r.city,
      is24_7: r.is24_7,
      languages: r.languages,
      services: r.services,
      verifiedAt: r.verifiedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    }))
  );
}
