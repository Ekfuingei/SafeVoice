'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const STATUSES = ['NEW', 'ASSIGNED', 'CONTACTED', 'IN_PROGRESS', 'RESOLVED', 'REFERRED'];
const REGIONS = ['Centre', 'Littoral', 'North-West', 'South-West', 'West', 'East', 'North', 'Far North', 'Adamawa', 'South'];
const TYPES = ['GBV_DOMESTIC_VIOLENCE', 'SEXUAL_ASSAULT_RAPE', 'CHILD_ABUSE', 'HUMAN_TRAFFICKING', 'HARASSMENT_STALKING', 'OTHER'];

export default function CaseFilters({
  currentParams,
}: {
  currentParams: { status?: string; region?: string; type?: string; q?: string };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/admin/cases?${next.toString()}`);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const q = (form.elements.namedItem('q') as HTMLInputElement)?.value?.trim();
    update('q', q ?? '');
  };

  const clearFilters = () => {
    router.push('/admin/cases');
  };

  const hasFilters = currentParams.status || currentParams.region || currentParams.type || currentParams.q;

  return (
    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
      <form onSubmit={handleSearch} className="flex gap-2 flex-1 sm:flex-initial min-w-0">
        <input
          name="q"
          type="text"
          placeholder="Case code or search..."
          defaultValue={currentParams.q}
          className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm w-full sm:w-40 min-w-0 focus:border-[var(--accent)] focus:outline-none"
        />
        <button type="submit" className="px-3 py-2 rounded-xl bg-[var(--accent-subtle)] text-[var(--accent)] text-sm font-medium">
          Search
        </button>
      </form>
      <select
        value={currentParams.status ?? ''}
        onChange={(e) => update('status', e.target.value)}
        className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm"
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select
        value={currentParams.region ?? ''}
        onChange={(e) => update('region', e.target.value)}
        className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm"
      >
        <option value="">All regions</option>
        {REGIONS.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <select
        value={currentParams.type ?? ''}
        onChange={(e) => update('type', e.target.value)}
        className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm"
      >
        <option value="">All types</option>
        {TYPES.map((t) => (
          <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
        ))}
      </select>
      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="px-3 py-2 rounded-xl text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          Clear
        </button>
      )}
    </div>
  );
}
