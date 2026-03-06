import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { canManageResources } from '@/lib/admin-auth';
import { createAuditLog } from '@/lib/audit';
import { z } from 'zod';

const ResourceSchema = z.object({
  name: z.string().min(1).max(200),
  nameFr: z.string().max(200).optional().nullable(),
  type: z.enum(['NGO', 'LEGAL', 'MEDICAL', 'POLICE', 'GOVERNMENT']),
  description: z.string().min(1).max(2000),
  descriptionFr: z.string().max(2000).optional().nullable(),
  phone: z.string().max(50).optional().nullable(),
  whatsapp: z.string().max(50).optional().nullable(),
  email: z.string().email().max(200).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  region: z.string().min(1).max(100),
  city: z.string().max(100).optional().nullable(),
  is24_7: z.boolean().optional(),
  languages: z.string().min(1).max(500),
  services: z.string().min(1).max(500),
  verified: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminFromSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageResources(admin)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await request.json();
  const data = ResourceSchema.parse(body);

  const resource = await prisma.resource.create({
    data: {
      name: data.name,
      nameFr: data.nameFr ?? null,
      type: data.type,
      description: data.description,
      descriptionFr: data.descriptionFr ?? null,
      phone: data.phone ?? null,
      whatsapp: data.whatsapp ?? null,
      email: data.email ?? null,
      address: data.address ?? null,
      region: data.region,
      city: data.city ?? null,
      is24_7: data.is24_7 ?? false,
      languages: data.languages,
      services: data.services,
      verifiedAt: data.verified ? new Date() : null,
    },
  });

  await createAuditLog(admin.id, 'CREATE_RESOURCE', 'Resource', resource.id, { name: data.name });
  return NextResponse.json({ ok: true, resource });
}
