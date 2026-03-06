'use client';

import { useEffect, useState } from 'react';

interface AuditEntry {
  id: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  admin: { name: string; email: string; role: string };
}

export default function AuditLogViewer() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    if (actionFilter) params.set('action', actionFilter);
    fetch(`/api/admin/audit?${params}`)
      .then((r) => r.json())
      .then(setLogs)
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, [actionFilter]);

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <p className="text-[var(--text-muted)]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Filter by action (e.g. LOGIN, REPLY)"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border-2 border-[var(--border)] flex-1 max-w-xs"
        />
      </div>
      <div className="space-y-2">
        {logs.map((log) => (
          <div key={log.id} className="card p-4 flex flex-wrap gap-4 items-start">
            <div className="min-w-0">
              <p className="font-medium text-[var(--text-primary)]">{log.action}</p>
              <p className="text-sm text-[var(--text-muted)]">
                {log.admin.name} ({log.admin.email}) • {new Date(log.createdAt).toLocaleString()}
              </p>
            </div>
            {(log.targetType || log.metadata) && (
              <div className="text-sm text-[var(--text-secondary)]">
                {log.targetType && <span>{log.targetType} {log.targetId && `#${log.targetId.slice(-6)}`}</span>}
                {log.metadata && Object.keys(log.metadata).length > 0 && (
                  <pre className="mt-1 text-xs bg-[var(--bg-warm)] p-2 rounded overflow-x-auto max-w-md">
                    {JSON.stringify(log.metadata)}
                  </pre>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {logs.length === 0 && (
        <div className="card p-12 text-center">
          <p className="text-[var(--text-muted)]">No audit entries</p>
        </div>
      )}
    </div>
  );
}
