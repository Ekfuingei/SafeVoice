/**
 * Security tests: auth bypass, injection, rate limits, role escalation.
 */
import { describe, it, expect } from 'vitest';

const BASE = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function fetchJson(path: string, init?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, init);
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

describe('Security: Auth bypass', () => {
  it('admin routes reject requests without session', async () => {
    const endpoints = [
      '/api/admin/cases',
      '/api/admin/resources',
      '/api/admin/users',
      '/api/admin/audit',
      '/api/admin/export',
    ];
    for (const path of endpoints) {
      const { res } = await fetchJson(path);
      expect(res.status).toBe(401);
    }
  });

  it('admin routes reject requests with invalid session cookie', async () => {
    const { res } = await fetchJson('/api/admin/cases', {
      headers: { Cookie: 'safevoice_admin=invalid-fake-id' },
    });
    expect(res.status).toBe(401);
  });
});

describe('Security: Input validation', () => {
  it('report analyze rejects short text', async () => {
    const { res, data } = await fetchJson('/api/report/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportText: 'short' }),
    });
    expect(res.status).toBe(400);
    expect(data.error || data).toBeTruthy();
  });

  it('report analyze rejects invalid JSON', async () => {
    const { res } = await fetch('/api/report/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    });
    expect(res.status).toBe(400);
  });

  it('case lookup normalizes and validates code format', async () => {
    const { res } = await fetchJson('/api/case/sv-cm-1234-ab'); // lowercase
    // Should accept format, but 404 if not found (code gets uppercased)
    expect([400, 404]).toContain(res.status);
  });

  it('case lookup rejects SQL injection attempt in code', async () => {
    const { res } = await fetchJson('/api/case/SV-CM-%27;DELETE--');
    expect(res.status).toBe(400);
  });
});

describe('Security: Rate limiting', () => {
  it('case lookup enforces rate limit (30/min)', async () => {
    // Make 35 requests from same IP - last few should get 429
    const results: number[] = [];
    for (let i = 0; i < 35; i++) {
      const { res } = await fetch(`${BASE}/api/case/SV-CM-XXXX-XX`, {
        headers: { 'x-forwarded-for': '192.168.1.100' },
      });
      results.push(res.status);
    }
    const rateLimited = results.filter((s) => s === 429);
    expect(rateLimited.length).toBeGreaterThan(0);
  }, 20000);
});
