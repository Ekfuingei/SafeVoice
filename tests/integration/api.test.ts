/**
 * Integration tests for API routes.
 * Run with: TEST_BASE_URL=http://localhost:3000 npm run test:integration
 */
import { describe, it, expect } from 'vitest';

const BASE = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function fetchJson(path: string, init?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, init);
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

describe('Public API', () => {
  describe('GET /api/stats', () => {
    it('returns stats object', async () => {
      const { res, data } = await fetchJson('/api/stats');
      expect(res.status).toBe(200);
      expect(data).toHaveProperty('totalReports');
      expect(data).toHaveProperty('thisMonth');
      expect(typeof data.totalReports).toBe('number');
    });
  });

  describe('GET /api/resources', () => {
    it('returns array of resources', async () => {
      const { res, data } = await fetchJson('/api/resources');
      expect(res.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      if (data.length > 0) {
        expect(data[0]).toHaveProperty('id');
        expect(data[0]).toHaveProperty('name');
        expect(data[0]).toHaveProperty('region');
      }
    });
  });

  describe('GET /api/case/[code]', () => {
    it('returns 400 for invalid code', async () => {
      const { res, data } = await fetchJson('/api/case/invalid');
      expect(res.status).toBe(400);
      expect(data.error).toBeTruthy();
    });

    it('returns 400 for wrong format', async () => {
      const { res } = await fetchJson('/api/case/not-a-code');
      expect(res.status).toBe(400);
    });

    it('returns 404 for non-existent valid code', async () => {
      const { res, data } = await fetchJson('/api/case/SV-CM-XXXX-XX');
      expect(res.status).toBe(404);
      expect(data.error).toBeTruthy();
    });
  });
});

describe('Admin API (unauthenticated)', () => {
  it('GET /api/admin/cases returns 401', async () => {
    const { res } = await fetchJson('/api/admin/cases');
    expect(res.status).toBe(401);
  });

  it('GET /api/admin/resources returns 401', async () => {
    const { res } = await fetchJson('/api/admin/resources');
    expect(res.status).toBe(401);
  });

  it('GET /api/admin/export returns 401', async () => {
    const { res } = await fetchJson('/api/admin/export');
    expect(res.status).toBe(401);
  });

  it('POST /api/admin/login with invalid credentials returns 401', async () => {
    const { res, data } = await fetchJson('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad@bad.com', password: 'wrong' }),
    });
    expect(res.status).toBe(401);
    expect(data.error).toBeTruthy();
  });
});
