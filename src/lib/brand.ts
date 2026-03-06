/**
 * SafeVoice Cameroon – Brand configuration
 */

export const brand = {
  name: 'SafeVoice',
  nameFr: 'Voix Sûre', // French: Safe Voice
  nameFull: 'SafeVoice Cameroon',
  taglineEn: 'You are safe here. No identity required.',
  taglineFr: 'Vous êtes en sécurité. Aucune identité requise.',
  description: 'Anonymous platform for survivors and witnesses of gender-based violence, sexual assault, child abuse, and trafficking in Cameroon. Get connected to verified support.',
  mission: 'To provide a safe, anonymous channel for survivors and witnesses to report GBV and abuse, and connect them with verified support services across Cameroon.',
  partnerPortal: 'SafeVoice Partner Portal',
  partnerAudience: 'NGOs • Security • Government • Researchers',
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://safevoice.cm',
  caseCodeFormat: 'SV-CM-XXXX-XX',

  /** Brand colors – use CSS vars in UI */
  colors: {
    primary: '#2d6a4f',
    primaryHover: '#1b4332',
    primarySoft: '#d8e9e3',
    primarySubtle: '#e8f2ef',
    quickExit: '#b91c1c',
    quickExitHover: '#991b1b',
    text: '#1c2d1c',
    textMuted: '#6b7b6b',
    bg: '#faf9f6',
  } as const,
} as const;
