'use client';

import { useEffect, useState } from 'react';

interface Resource {
  id: string;
  name: string;
  nameFr: string | null;
  type: string;
  description: string;
  descriptionFr: string | null;
  region: string;
  city: string | null;
  phone: string | null;
  whatsapp: string | null;
  languages: string;
  services: string;
  is24_7: boolean;
  verifiedAt: string | null;
}

export default function ResourceList() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const fetchResources = () => {
    fetch('/api/admin/resources')
      .then((r) => r.json())
      .then(setResources)
      .catch(() => setResources([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResources();
  }, []);

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <p className="text-[var(--text-muted)]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="btn-primary"
        >
          Add organisation
        </button>
      </div>
      {showAdd && (
        <ResourceForm
          onClose={() => setShowAdd(false)}
          onSaved={() => {
            setShowAdd(false);
            fetchResources();
          }}
        />
      )}
      <div className="space-y-3">
        {resources.map((r) => (
          <ResourceCard
            key={r.id}
            resource={r}
            editing={editing === r.id}
            onEdit={() => setEditing(r.id)}
            onClose={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              fetchResources();
            }}
            onDeleted={() => fetchResources()}
          />
        ))}
      </div>
    </div>
  );
}

function ResourceCard({
  resource,
  editing,
  onEdit,
  onClose,
  onSaved,
  onDeleted,
}: {
  resource: Resource;
  editing: boolean;
  onEdit: () => void;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
}) {
  if (editing) {
    return (
      <ResourceForm
        resource={resource}
        onClose={onClose}
        onSaved={onSaved}
        onDeleted={onDeleted}
      />
    );
  }
  return (
    <div className="card p-5 flex justify-between items-start">
      <div>
        <div className="flex items-center gap-2">
          <p className="font-semibold text-[var(--text-primary)]">{resource.name}</p>
          {resource.verifiedAt && (
            <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-medium">Verified</span>
          )}
        </div>
        <p className="text-sm text-[var(--text-muted)] mt-1">{resource.type} • {resource.region}{resource.city ? ` • ${resource.city}` : ''}</p>
      </div>
      <button onClick={onEdit} className="text-sm text-[var(--accent)] font-medium hover:underline">
        Edit
      </button>
    </div>
  );
}

function ResourceForm({
  resource,
  onClose,
  onSaved,
  onDeleted,
}: {
  resource?: Resource;
  onClose: () => void;
  onSaved: () => void;
  onDeleted?: () => void;
}) {
  const [form, setForm] = useState({
    name: resource?.name ?? '',
    nameFr: resource?.nameFr ?? '',
    type: resource?.type ?? 'NGO',
    description: resource?.description ?? '',
    phone: resource?.phone ?? '',
    region: resource?.region ?? 'Centre',
    city: resource?.city ?? '',
    languages: resource?.languages ?? 'French,English',
    services: resource?.services ?? 'GBV_DOMESTIC_VIOLENCE,SEXUAL_ASSAULT_RAPE',
    is24_7: resource?.is24_7 ?? false,
    verified: !!resource?.verifiedAt,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const REGIONS = ['Centre', 'Littoral', 'North-West', 'South-West', 'West', 'East', 'North', 'Far North', 'Adamawa', 'South'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const url = resource ? `/api/admin/resources/${resource.id}` : '/api/admin/resources/create';
      const res = await fetch(url, {
        method: resource ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          nameFr: form.nameFr || null,
          type: form.type,
          description: form.description,
          phone: form.phone || null,
          region: form.region,
          city: form.city || null,
          languages: form.languages,
          services: form.services,
          is24_7: form.is24_7,
          verified: form.verified,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!resource || !onDeleted) return;
    if (!confirm('Delete this organisation? This cannot be undone.')) return;
    const res = await fetch(`/api/admin/resources/${resource.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) alert(data.error || 'Failed to delete');
    else onDeleted();
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4">
      <h3 className="font-semibold">{resource ? 'Edit organisation' : 'Add organisation'}</h3>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Name</label>
        <input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Type</label>
        <select
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
        >
          {['NGO', 'LEGAL', 'MEDICAL', 'POLICE', 'GOVERNMENT'].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)] min-h-[80px]"
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Region</label>
          <select
            value={form.region}
            onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
            className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">City</label>
          <input
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Phone</label>
        <input
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
        />
      </div>
      <div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.verified}
            onChange={(e) => setForm((f) => ({ ...f, verified: e.target.checked }))}
          />
          <span className="text-sm">Verified (appears in matching)</span>
        </label>
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : resource ? 'Save' : 'Add'}
        </button>
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border-2 border-[var(--border)]">
          Cancel
        </button>
        {resource && onDeleted && (
          <button type="button" onClick={handleDelete} className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl">
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
