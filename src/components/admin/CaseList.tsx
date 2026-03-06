'use client';

import { useState } from 'react';

interface CaseItem {
  id: string;
  caseCode: string;
  incidentType: string;
  severity: string;
  urgency: string;
  region: string | null;
  townOrVillage: string | null;
  quarter: string | null;
  aiSummary: string | null;
  status: string;
  contactPreference: string;
  createdAt: string;
  messages: Array<{ content: string; createdAt: string }>;
  resources: Array<{ id: string; name: string; type: string; phone: string | null; region: string }>;
}

interface Resource {
  id: string;
  name: string;
  type: string;
  region: string;
}

export default function CaseList({ cases, allResources = [] }: { cases: CaseItem[]; allResources?: Resource[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [referCaseId, setReferCaseId] = useState<string | null>(null);
  const [referResourceId, setReferResourceId] = useState('');

  const sendReply = async (id: string) => {
    if (!reply.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/cases/${id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: reply }),
      });
      if (res.ok) {
        setReply('');
        setExpanded(null);
        window.location.reload();
      }
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/cases/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    window.location.reload();
  };

  const referCase = async (id: string) => {
    if (!referResourceId) return;
    const res = await fetch(`/api/admin/cases/${id}/refer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceId: referResourceId }),
    });
    if (res.ok) {
      setReferCaseId(null);
      setReferResourceId('');
      window.location.reload();
    } else {
      const data = await res.json();
      alert(data.error || 'Referral failed');
    }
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
    <div className="space-y-4">
      {cases.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-[var(--text-muted)]">No cases yet.</p>
        </div>
      ) : (
        cases.map((c) => (
          <div key={c.id} className="card overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === c.id ? null : c.id)}
              className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-[var(--bg-warm)]/50 transition-colors"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-mono font-semibold text-[var(--text-primary)]">{c.caseCode}</span>
                <span className="text-sm text-[var(--text-muted)]">
                  {c.incidentType.replace(/_/g, ' ')}
                </span>
                {c.region && (
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] font-medium text-xs">
                    {c.region}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${statusColors[c.status] || 'bg-gray-100 text-gray-700'}`}>
                  {c.status}
                </span>
                {c.urgency === 'IMMEDIATE_DANGER' && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-100 text-red-700">
                    Urgent
                  </span>
                )}
                <svg
                  className={`w-5 h-5 text-[var(--text-muted)] transition-transform ${expanded === c.id ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>
            {expanded === c.id && (
              <div className="px-5 pb-5 pt-2 border-t border-[var(--border)]">
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{c.aiSummary}</p>
                <p className="text-xs text-[var(--text-muted)] mt-3">
                  {[c.region, c.townOrVillage, c.quarter].filter(Boolean).length > 0 && (
                    <span className="text-[var(--accent)]">
                      {[c.region, c.townOrVillage, c.quarter].filter(Boolean).join(' • ')} •{' '}
                    </span>
                  )}
                  Contact: {c.contactPreference} • {new Date(c.createdAt).toLocaleString()}
                </p>
                {c.messages.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-muted)]">Messages sent:</p>
                    {c.messages.map((m, i) => (
                      <div key={i} className="rounded-xl bg-[var(--bg-warm)] p-3 text-sm text-[var(--text-secondary)]">
                        {m.content}
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap gap-3 items-stretch sm:items-end">
                  <div className="w-full sm:w-auto">
                    <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Status</label>
                    <select
                      value={c.status}
                      onChange={(e) => updateStatus(c.id, e.target.value)}
                      className="w-full sm:w-auto px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none min-h-[44px]"
                    >
                      {['NEW', 'ASSIGNED', 'CONTACTED', 'IN_PROGRESS', 'RESOLVED', 'REFERRED'].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  {allResources.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                      <select
                        value={referCaseId === c.id ? referResourceId : ''}
                        onChange={(e) => {
                          setReferCaseId(c.id);
                          setReferResourceId(e.target.value);
                        }}
                        className="w-full sm:min-w-[200px] px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm focus:border-[var(--accent)] focus:outline-none min-h-[44px]"
                      >
                        <option value="">Refer to organisation...</option>
                        {allResources
                          .filter((r) => !c.resources.some((ca) => ca.id === r.id))
                          .map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name} ({r.region})
                            </option>
                          ))}
                      </select>
                      {referCaseId === c.id && referResourceId && (
                        <button
                          onClick={() => referCase(c.id)}
                          className="px-4 py-2 rounded-xl bg-amber-100 text-amber-800 text-sm font-medium hover:bg-amber-200 transition-colors"
                        >
                          Confirm refer
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex-1 w-full min-w-0">
                    <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Reply</label>
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Reply to victim (appears in their anonymous inbox)"
                      className="w-full px-3 py-2 rounded-xl border-2 border-[var(--border)] text-sm min-h-[60px] focus:border-[var(--accent)] focus:outline-none resize-y"
                    />
                  </div>
                  <button
                    onClick={() => sendReply(c.id)}
                    disabled={loading || !reply.trim()}
                    className="btn-primary disabled:opacity-50 disabled:transform-none"
                  >
                    Send reply
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
