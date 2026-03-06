'use client';

import { useEffect, useState } from 'react';

interface Stats {
  totalReports: number;
  thisMonth: number;
  resolved: number;
  inProgress: number;
  contacted: number;
  newReports: number;
  lastUpdated: string;
}

const statConfig = [
  { key: 'totalReports' as const, en: 'Total reports', fr: 'Rapports totaux', color: 'bg-[var(--accent-subtle)] text-[var(--accent)]' },
  { key: 'thisMonth' as const, en: 'This month', fr: 'Ce mois-ci', color: 'bg-[var(--accent-subtle)] text-[var(--accent)]' },
  { key: 'resolved' as const, en: 'Resolved', fr: 'Résolus', color: 'bg-emerald-50 text-emerald-700' },
  { key: 'inProgress' as const, en: 'In progress', fr: 'En cours', color: 'bg-amber-50 text-amber-700' },
  { key: 'contacted' as const, en: 'Contacted', fr: 'Contactés', color: 'bg-sky-50 text-sky-700' },
  { key: 'newReports' as const, en: 'New', fr: 'Nouveaux', color: 'bg-slate-100 text-slate-700' },
];

export default function PlatformStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [lang, setLang] = useState<'en' | 'fr'>('en');

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  if (!stats) {
    return (
      <div className="card p-6 md:p-8">
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          {lang === 'en' ? 'Platform transparency' : 'Transparence de la plateforme'}
        </h2>
        <div className="h-32 flex items-center justify-center">
          <div className="flex gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  const t = (en: string, fr: string) => (lang === 'en' ? en : fr);

  return (
    <div className="card p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          {t('Platform transparency', 'Transparence de la plateforme')}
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
      <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
        {t(
          'Real-time anonymised statistics. No personal data is ever shown.',
          'Statistiques anonymisées en temps réel. Aucune donnée personnelle.'
        )}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {statConfig.map(({ key, en, fr, color }) => (
          <div key={key} className={`rounded-xl p-4 ${color} transition-transform duration-200 hover:scale-[1.02]`}>
            <p className="text-2xl font-bold">{stats[key]}</p>
            <p className="text-sm font-medium opacity-90 mt-0.5">{t(en, fr)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-[var(--text-muted)] mt-5">
        {t('Last updated: ', 'Dernière mise à jour : ')}
        {new Date(stats.lastUpdated).toLocaleString()}
      </p>
    </div>
  );
}
