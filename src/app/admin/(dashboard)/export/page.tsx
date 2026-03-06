'use client';

import { useState } from 'react';

export default function ExportPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const csvUrl = () => {
    const params = new URLSearchParams();
    params.set('format', 'csv');
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return `/api/admin/export?${params}`;
  };

  const jsonUrl = () => {
    const params = new URLSearchParams();
    params.set('format', 'json');
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return `/api/admin/export?${params}`;
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'Instrument Serif, Georgia, serif' }}>
        Export data
      </h1>
      <p className="text-[var(--text-secondary)] mb-8 leading-relaxed">
        Download anonymised statistics for donor reporting. No names, case codes, or identifying data.
      </p>
      <div className="card p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">From (YYYY-MM)</label>
          <input
            type="month"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full p-3.5 rounded-xl border-2 border-[var(--border)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">To (YYYY-MM)</label>
          <input
            type="month"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full p-3.5 rounded-xl border-2 border-[var(--border)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)]"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <a
            href={csvUrl()}
            className="inline-flex items-center gap-2 btn-primary"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Download CSV
          </a>
          <a
            href={jsonUrl()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-[var(--border)] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-warm)] hover:border-[var(--accent)] transition-all"
          >
            Download JSON
          </a>
        </div>
      </div>
    </div>
  );
}
