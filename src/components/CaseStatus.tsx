'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { brand } from '@/lib/brand';

interface CaseData {
  caseCode: string;
  status: string;
  aiResponse: string;
  resources: Array<{
    name: string;
    nameFr?: string | null;
    type: string;
    description: string;
    phone?: string | null;
    whatsapp?: string | null;
    address?: string | null;
    region: string;
    is24_7: boolean;
  }>;
  messages: Array<{ content: string; createdAt: string; fromNgo: boolean }>;
}

export default function CaseStatus({ code }: { code: string }) {
  const [data, setData] = useState<CaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/case/${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false));
  }, [code]);

  if (loading) {
    return (
      <div className="card p-8 sm:p-12 text-center">
        <div className="flex justify-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
        <p className="text-[var(--text-secondary)]">Loading your case...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="card p-6 sm:p-8">
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 mb-6">
          <p className="font-semibold text-amber-900">{error || 'Case not found'}</p>
        <p className="text-sm text-amber-800 mt-2">
          Please check your case code. It looks like: {brand.caseCodeFormat}
        </p>
        </div>
        <Link href="/" className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:underline">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to {brand.name}
        </Link>
      </div>
    );
  }

  const statusLabels: Record<string, string> = {
    NEW: 'New',
    ASSIGNED: 'Assigned',
    CONTACTED: 'Contacted',
    IN_PROGRESS: 'In progress',
    RESOLVED: 'Resolved',
    REFERRED: 'Referred',
  };

  const statusColors: Record<string, string> = {
    NEW: 'bg-slate-100 text-slate-700',
    ASSIGNED: 'bg-blue-100 text-blue-700',
    CONTACTED: 'bg-sky-100 text-sky-700',
    IN_PROGRESS: 'bg-amber-100 text-amber-700',
    RESOLVED: 'bg-emerald-100 text-emerald-700',
    REFERRED: 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
          Your case
        </h1>
        <p className="font-mono text-lg sm:text-xl mt-2 text-[var(--text-primary)] tracking-wider break-all">{data.caseCode}</p>
        <span className={`inline-block mt-3 px-3 py-1.5 rounded-xl text-sm font-medium ${statusColors[data.status] || 'bg-gray-100 text-gray-700'}`}>
          {statusLabels[data.status] || data.status}
        </span>
      </header>

      {data.aiResponse && (
        <div className="card p-6">
          <h2 className="font-semibold text-[var(--text-primary)] mb-3">Summary</h2>
          <p className="text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">{data.aiResponse}</p>
        </div>
      )}

      {data.messages.length > 0 && (
        <div>
          <h2 className="font-semibold text-lg text-[var(--text-primary)] mb-4" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
            Messages from support
          </h2>
          <div className="space-y-4">
            {data.messages.map((m, i) => (
              <div key={i} className="card p-5">
                <p className="text-xs text-[var(--text-muted)] mb-2">
                  {new Date(m.createdAt).toLocaleDateString()}
                </p>
                <p className="text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">{m.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.resources.length > 0 && (
        <div>
          <h2 className="font-semibold text-lg text-[var(--text-primary)] mb-4" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
            Resources
          </h2>
          <div className="space-y-4">
            {data.resources.map((r) => (
              <div key={r.name} className="card p-5 hover:shadow-lg transition-shadow">
                <p className="font-semibold text-[var(--accent)]">{r.name}</p>
                <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">{r.description}</p>
                {r.phone && (
                  <a href={`tel:${r.phone}`} className="inline-flex items-center gap-2 mt-3 text-[var(--accent)] font-medium hover:underline">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    {r.phone}
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <Link
        href="/"
        className="inline-flex items-center gap-2 text-[var(--accent)] font-semibold hover:underline"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back to {brand.name}
      </Link>
    </div>
  );
}
