'use client';

import { useState } from 'react';

const STEPS = [
  {
    num: 1,
    titleEn: 'Choose incident type',
    titleFr: 'Choisir le type d\'incident',
    descEn: 'GBV, Sexual Assault, Child Abuse, Trafficking, Harassment, or Other. No login required.',
    descFr: 'VBG, Agression sexuelle, Abus sur enfant, Trafic, Harcèlement ou Autre. Pas de connexion.',
  },
  {
    num: 2,
    titleEn: 'Add location (optional)',
    titleFr: 'Ajouter la localisation (optionnel)',
    descEn: 'Region, town, quarter – helps us connect you with support near you.',
    descFr: 'Région, ville, quartier – pour vous connecter à des services proches.',
  },
  {
    num: 3,
    titleEn: 'Describe what happened',
    titleFr: 'Décrire ce qui s\'est passé',
    descEn: 'Type or speak in any language. French, English, Pidgin, Ewondo, Fulfulde, and 50+ more.',
    descFr: 'Écrivez ou parlez dans n\'importe quelle langue.',
  },
  {
    num: 4,
    titleEn: 'Choose how to stay in touch',
    titleFr: 'Choisir comment rester en contact',
    descEn: 'Anonymous inbox, WhatsApp bridge, or share your number. You control all contact.',
    descFr: 'Boîte anonyme, pont WhatsApp ou partager votre numéro. Vous contrôlez tout.',
  },
  {
    num: 5,
    titleEn: 'Get help',
    titleFr: 'Obtenir de l\'aide',
    descEn: 'AI matches you with 4–6 verified organisations. Save your case code to check for replies.',
    descFr: 'L\'IA vous met en contact avec 4–6 organisations vérifiées. Conservez votre code de dossier.',
  },
];

export default function HowToReport() {
  const [lang, setLang] = useState<'en' | 'fr'>('en');

  return (
    <div className="card p-5 sm:p-6 md:p-8 overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          {lang === 'en' ? 'How to report' : 'Comment signaler'}
        </h2>
        <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-warm)]">
          <button
            onClick={() => setLang('en')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${lang === 'en' ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
          >
            EN
          </button>
          <button
            onClick={() => setLang('fr')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${lang === 'fr' ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}
          >
            FR
          </button>
        </div>
      </div>
      <ol className="space-y-5">
        {STEPS.map((step) => (
          <li key={step.num} className="flex gap-5 group">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white font-bold text-sm shadow-sm group-hover:scale-105 transition-transform duration-200">
              {step.num}
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-[var(--text-primary)]">
                {lang === 'en' ? step.titleEn : step.titleFr}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                {lang === 'en' ? step.descEn : step.descFr}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
