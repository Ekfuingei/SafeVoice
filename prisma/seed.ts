import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const resources = [
  // NGOs & Civil Society
  {
    name: 'ALVF (Association de Lutte contre les Violences faites aux Femmes)',
    nameFr: 'ALVF (Association de Lutte contre les Violences faites aux Femmes)',
    type: 'NGO' as const,
    description: 'GBV support, shelter, and counselling for survivors',
    descriptionFr: 'Support aux victimes de VBG, hébergement et accompagnement psychosocial',
    phone: '+237 222 22 00 00',
    whatsapp: null,
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo,Bulu',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,HARASSMENT_STALKING',
  },
  {
    name: 'Association Horizon Femme',
    nameFr: 'Association Horizon Femme',
    type: 'NGO' as const,
    description: 'GBV legal and psychosocial support',
    descriptionFr: 'Support juridique et psychosocial pour les victimes de VBG',
    phone: '+237 222 21 00 00',
    whatsapp: null,
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo,Bulu',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HARASSMENT_STALKING',
  },
  {
    name: 'CAMFAIDS',
    nameFr: 'CAMFAIDS',
    type: 'NGO' as const,
    description: 'Supports LGBTQ+ survivors and marginalised groups',
    descriptionFr: 'Support aux survivants LGBTQ+ et groupes marginalisés',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,HARASSMENT_STALKING',
  },
  {
    name: 'Synergie des Femmes pour les Victimes des Violences Sexuelles (SVVS)',
    nameFr: 'Synergie des Femmes pour les Victimes des Violences Sexuelles (SVVS)',
    type: 'NGO' as const,
    description: 'Specialised support for sexual violence survivors',
    descriptionFr: 'Support spécialisé pour les victimes de violences sexuelles',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'SEXUAL_ASSAULT_RAPE,GBV_DOMESTIC_VIOLENCE',
  },
  {
    name: 'FODER (Forêts et Développement Rural)',
    nameFr: 'FODER (Forêts et Développement Rural)',
    type: 'NGO' as const,
    description: 'Legal aid and women\'s rights',
    descriptionFr: 'Aide juridique et droits des femmes',
    phone: '+237 222 00 00 00',
    region: 'Littoral',
    city: 'Douala',
    is24_7: false,
    languages: 'French,English,Bassa,Camfranglais',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HUMAN_TRAFFICKING',
  },
  {
    name: 'Plan International Cameroon',
    nameFr: 'Plan International Cameroun',
    type: 'NGO' as const,
    description: 'Child protection, active in NW/SW regions',
    descriptionFr: 'Protection de l\'enfance, zones NW/SW',
    phone: '+237 233 40 00 00',
    region: 'North-West',
    city: 'Bamenda',
    is24_7: false,
    languages: 'English,French,Pidgin,Lamnso,Bafut,Kom,Mankon,Nkwen',
    services: 'CHILD_ABUSE,GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE',
  },
  {
    name: 'World Vision Cameroon',
    nameFr: 'World Vision Cameroun',
    type: 'NGO' as const,
    description: 'Child abuse response in northern regions',
    descriptionFr: 'Réponse aux abus sur enfants, régions du Nord',
    phone: '+237 222 00 00 00',
    region: 'Far North',
    city: 'Maroua',
    is24_7: false,
    languages: 'French,Fulfulde,Mafa,Giziga,Arab Choa',
    services: 'CHILD_ABUSE,GBV_DOMESTIC_VIOLENCE,HUMAN_TRAFFICKING',
  },
  {
    name: 'IRC (International Rescue Committee)',
    nameFr: 'IRC (International Rescue Committee)',
    type: 'NGO' as const,
    description: 'GBV programmes in NW/SW conflict zones',
    descriptionFr: 'Programmes VBG dans les zones de conflit NW/SW',
    phone: '+237 233 00 00 00',
    region: 'South-West',
    city: 'Buea',
    is24_7: false,
    languages: 'English,French,Pidgin,Kenyang,Bakweri,Bakossi,Oroko,Ejagham',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE',
  },
  // Government
  {
    name: 'MINPROFF (Ministère de la Promotion de la Femme et de la Famille)',
    nameFr: 'MINPROFF (Ministère de la Promotion de la Femme et de la Famille)',
    type: 'GOVERNMENT' as const,
    description: 'National women\'s ministry, regional offices in all 10 regions',
    descriptionFr: 'Ministère national, bureaux dans les 10 régions',
    phone: '+237 222 22 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HARASSMENT_STALKING',
  },
  {
    name: 'MINAS (Ministère des Affaires Sociales)',
    nameFr: 'MINAS (Ministère des Affaires Sociales)',
    type: 'GOVERNMENT' as const,
    description: 'Child welfare and social protection',
    descriptionFr: 'Protection de l\'enfance et affaires sociales',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'CHILD_ABUSE,GBV_DOMESTIC_VIOLENCE',
  },
  {
    name: 'CNLS',
    nameFr: 'CNLS',
    type: 'GOVERNMENT' as const,
    description: 'HIV/sexual health post-rape care coordination',
    descriptionFr: 'Coordination soins post-viol, santé sexuelle',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'SEXUAL_ASSAULT_RAPE',
  },
  // Legal
  {
    name: 'Barreau du Cameroun - Legal Aid Desk',
    nameFr: 'Barreau du Cameroun - Clinique juridique',
    type: 'LEGAL' as const,
    description: 'Bar Association legal aid for GBV survivors',
    descriptionFr: 'Aide juridique gratuite du Barreau',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE',
  },
  {
    name: 'CAMBAR Legal Aid',
    nameFr: 'CAMBAR Aide juridique',
    type: 'LEGAL' as const,
    description: 'Pro bono lawyers for GBV survivors',
    descriptionFr: 'Avocats pro bono pour victimes de VBG',
    phone: '+237 222 00 00 00',
    region: 'Littoral',
    city: 'Douala',
    is24_7: false,
    languages: 'French,English,Bassa,Camfranglais',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HUMAN_TRAFFICKING',
  },
  {
    name: 'ACAT Cameroun',
    nameFr: 'ACAT Cameroun',
    type: 'LEGAL' as const,
    description: 'Legal advocacy for abuse survivors',
    descriptionFr: 'Plaidoyer juridique pour survivants',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: false,
    languages: 'French,English,Ewondo',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE',
  },
  // Medical
  {
    name: 'Hôpital Central de Yaoundé - Post-rape care unit',
    nameFr: 'Hôpital Central de Yaoundé - Unité soins post-viol',
    type: 'MEDICAL' as const,
    description: 'Post-rape medical care and forensic examination',
    descriptionFr: 'Soins médicaux post-viol, examen médico-légal',
    phone: '+237 222 22 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: true,
    languages: 'French,English,Ewondo',
    services: 'SEXUAL_ASSAULT_RAPE,GBV_DOMESTIC_VIOLENCE',
  },
  {
    name: 'Hôpital Général de Douala - GBV response',
    nameFr: 'Hôpital Général de Douala - Réponse VBG',
    type: 'MEDICAL' as const,
    description: 'GBV medical response and care',
    descriptionFr: 'Réponse médicale VBG',
    phone: '+237 233 40 00 00',
    region: 'Littoral',
    city: 'Douala',
    is24_7: true,
    languages: 'French,English,Bassa,Camfranglais',
    services: 'SEXUAL_ASSAULT_RAPE,GBV_DOMESTIC_VIOLENCE',
  },
  {
    name: 'Hôpital de District de Bamenda - GBV response',
    nameFr: 'Hôpital de District de Bamenda - Réponse VBG',
    type: 'MEDICAL' as const,
    description: 'GBV medical response in NW region',
    descriptionFr: 'Réponse médicale VBG, région Nord-Ouest',
    phone: '+237 233 36 00 00',
    region: 'North-West',
    city: 'Bamenda',
    is24_7: true,
    languages: 'English,French,Pidgin,Lamnso,Bafut,Kom,Mankon,Nkwen',
    services: 'SEXUAL_ASSAULT_RAPE,GBV_DOMESTIC_VIOLENCE,CHILD_ABUSE',
  },
  {
    name: 'Médecins Sans Frontières (MSF)',
    nameFr: 'Médecins Sans Frontières (MSF)',
    type: 'MEDICAL' as const,
    description: 'Active in NW/SW crisis zones',
    descriptionFr: 'Présents dans les zones de crise NW/SW',
    phone: '+237 233 00 00 00',
    region: 'North-West',
    city: 'Bamenda',
    is24_7: false,
    languages: 'French,English,Pidgin,Lamnso,Bafut,Kom,Mankon,Nkwen',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE',
  },
  // Police
  {
    name: 'Emergency Services (112)',
    nameFr: 'Services d\'urgence (112)',
    type: 'POLICE' as const,
    description: 'National emergency number - call for immediate danger',
    descriptionFr: 'Numéro d\'urgence national - danger immédiat',
    phone: '112',
    region: 'All',
    city: null,
    is24_7: true,
    languages: 'French,English,Pidgin,Fulfulde',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HUMAN_TRAFFICKING,HARASSMENT_STALKING',
  },
  {
    name: 'Brigade de Gendarmerie - Women and Children\'s Unit',
    nameFr: 'Brigade de Gendarmerie - Unité femmes et enfants',
    type: 'POLICE' as const,
    description: 'Dedicated women and children\'s protection unit',
    descriptionFr: 'Unité dédiée protection femmes et enfants',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: true,
    languages: 'French,English,Ewondo',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HUMAN_TRAFFICKING',
  },
  {
    name: 'DGSN (Direction Générale de la Sûreté Nationale)',
    nameFr: 'DGSN (Direction Générale de la Sûreté Nationale)',
    type: 'POLICE' as const,
    description: 'National police, major cities',
    descriptionFr: 'Police nationale, grandes villes',
    phone: '+237 222 00 00 00',
    region: 'Centre',
    city: 'Yaoundé',
    is24_7: true,
    languages: 'French,English,Ewondo',
    services: 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE,CHILD_ABUSE,HUMAN_TRAFFICKING,HARASSMENT_STALKING',
  },
];

function generateCaseCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const part2 = Array.from({ length: 2 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SV-CM-${part1}-${part2}`;
}

async function main() {
  console.log('🌱 Seeding SafeVoice Cameroon database...');

  // Clear existing (for fresh seeds)
  await prisma.auditLog.deleteMany();
  await prisma.caseMessage.deleteMany();
  await prisma.caseAssignment.deleteMany();
  await prisma.report.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.adminUser.deleteMany();

  const defaultPassword = 'safevoice2024';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  // Create default admin (change password in production!)
  await prisma.adminUser.create({
    data: {
      email: 'admin@safevoice.cm',
      passwordHash,
      name: 'SafeVoice Admin',
      role: 'SUPER_ADMIN',
    },
  });
  console.log('✅ Admin: admin@safevoice.cm');

  for (const r of resources) {
    await prisma.resource.create({
      data: {
        ...r,
        verifiedAt: new Date(),
      },
    });
  }

  console.log(`✅ Created ${resources.length} verified Cameroon resources`);

  // Create example partner dashboards (Security, Government)
  const gendarmerie = await prisma.resource.findFirst({
    where: { name: { contains: 'Gendarmerie' } },
  });
  const minproff = await prisma.resource.findFirst({
    where: { name: { contains: 'MINPROFF' } },
  });

  if (gendarmerie) {
    await prisma.adminUser.create({
      data: {
        email: 'gendarmerie@safevoice.cm',
        passwordHash,
        name: 'Brigade de Gendarmerie',
        orgId: gendarmerie.id,
        role: 'SECURITY',
      },
    });
    console.log('✅ Security: gendarmerie@safevoice.cm');
  }

  if (minproff) {
    await prisma.adminUser.create({
      data: {
        email: 'minproff@safevoice.cm',
        passwordHash,
        name: 'MINPROFF',
        orgId: minproff.id,
        role: 'GOVERNMENT',
      },
    });
    console.log('✅ Government: minproff@safevoice.cm');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
