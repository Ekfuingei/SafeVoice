'use client';

import { useEffect, useState } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  orgId: string | null;
  deactivatedAt: string | null;
  createdAt: string;
  lastLogin: string | null;
}

interface Resource {
  id: string;
  name: string;
  region: string;
}

export default function AdminUserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);

  useEffect(() => {
    fetch('/api/admin/users')
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users ?? []);
        setResources(data.resources ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const refresh = () => {
    fetch('/api/admin/users')
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users ?? []);
        setResources(data.resources ?? []);
      });
  };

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
        <button type="button" onClick={() => setShowInvite(true)} className="btn-primary">
          Invite user
        </button>
      </div>
      {showInvite && (
        <InviteForm
          resources={resources}
          onClose={() => setShowInvite(false)}
          onSaved={() => {
            setShowInvite(false);
            refresh();
          }}
        />
      )}
      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="card p-5 flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-[var(--text-primary)]">{u.name}</p>
                <span className="text-sm text-[var(--text-muted)]">{u.email}</span>
                {u.deactivatedAt && (
                  <span className="px-2 py-0.5 rounded-lg bg-red-100 text-red-700 text-xs">Deactivated</span>
                )}
              </div>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                {u.role}
                {u.orgId && ` • ${resources.find((r) => r.id === u.orgId)?.name ?? u.orgId}`}
              </p>
            </div>
            <UserActions user={u} resources={resources} onSaved={refresh} />
          </div>
        ))}
      </div>
    </div>
  );
}

function UserActions({
  user,
  resources,
  onSaved,
}: {
  user: User;
  resources: Resource[];
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    role: user.role,
    orgId: user.orgId ?? '',
    password: '',
    deactivated: !!user.deactivatedAt,
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: form.role,
          orgId: form.orgId || null,
          ...(form.password ? { password: form.password } : {}),
          deactivated: form.deactivated,
        }),
      });
      if (res.ok) {
        setEditing(false);
        onSaved();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed');
      }
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button onClick={() => setEditing(true)} className="text-sm text-[var(--accent)] font-medium hover:underline">
        Edit
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2 items-end">
      <select
        value={form.role}
        onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
        className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm"
      >
        {['SUPER_ADMIN', 'NGO_STAFF', 'SECURITY', 'GOVERNMENT', 'RESEARCHER'].map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
      <select
        value={form.orgId}
        onChange={(e) => setForm((f) => ({ ...f, orgId: e.target.value }))}
        className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm w-48"
      >
        <option value="">No organisation</option>
        {resources.map((r) => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>
      <input
        type="password"
        placeholder="New password (optional)"
        value={form.password}
        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
        className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm w-48"
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.deactivated}
          onChange={(e) => setForm((f) => ({ ...f, deactivated: e.target.checked }))}
        />
        Deactivated
      </label>
      <div className="flex gap-2">
        <button onClick={save} disabled={saving} className="btn-primary text-sm">
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button onClick={() => setEditing(false)} className="px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm">
          Cancel
        </button>
      </div>
    </div>
  );
}

function InviteForm({
  resources,
  onClose,
  onSaved,
}: {
  resources: Resource[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    email: '',
    name: '',
    role: 'NGO_STAFF' as const,
    orgId: '',
    temporaryPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          orgId: form.orgId || null,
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

  return (
    <form onSubmit={submit} className="card p-6 space-y-4">
      <h3 className="font-semibold">Invite new user</h3>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
          required
        />
      </div>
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
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Role</label>
        <select
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as typeof form.role }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
        >
          {['NGO_STAFF', 'SECURITY', 'GOVERNMENT', 'RESEARCHER'].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Organisation (for NGO_STAFF)</label>
        <select
          value={form.orgId}
          onChange={(e) => setForm((f) => ({ ...f, orgId: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
        >
          <option value="">None</option>
          {resources.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Temporary password</label>
        <input
          type="password"
          value={form.temporaryPassword}
          onChange={(e) => setForm((f) => ({ ...f, temporaryPassword: e.target.value }))}
          className="w-full p-3 rounded-xl border-2 border-[var(--border)]"
          minLength={8}
          required
        />
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Inviting...' : 'Invite'}
        </button>
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border-2 border-[var(--border)]">
          Cancel
        </button>
      </div>
    </form>
  );
}
