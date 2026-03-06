import { describe, it, expect } from 'vitest';
import { checkRateLimit } from '@/lib/rate-limit';

function mockRequest(ip = '192.168.1.1'): Request {
  return new Request('http://test.com', {
    headers: ip ? { 'x-forwarded-for': ip } : {},
  });
}

describe('rate-limit', () => {
  it('allows first request', () => {
    const result = checkRateLimit(mockRequest(), 'test-prefix', 5);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it('allows up to maxRequests', () => {
    const req = mockRequest('10.0.0.99');
    const prefix = 'max-req-test-' + Date.now();
    for (let i = 0; i < 5; i++) {
      const result = checkRateLimit(req, prefix, 5);
      expect(result.allowed).toBe(true);
    }
    const sixth = checkRateLimit(req, prefix, 5);
    expect(sixth.allowed).toBe(false);
    expect(sixth.remaining).toBe(0);
  });

  it.skip('resets after window (slow - 61s)', async () => {
    const req = mockRequest('10.0.0.1');
    const prefix = 'reset-test-' + Date.now();
    checkRateLimit(req, prefix, 2);
    checkRateLimit(req, prefix, 2);
    const third = checkRateLimit(req, prefix, 2);
    expect(third.allowed).toBe(false);
    await new Promise((r) => setTimeout(r, 61000));
    const afterReset = checkRateLimit(req, prefix, 2);
    expect(afterReset.allowed).toBe(true);
  });

  it('uses different keys per IP', () => {
    const r1 = checkRateLimit(mockRequest('1.1.1.1'), 'p', 1);
    const r2 = checkRateLimit(mockRequest('2.2.2.2'), 'p', 1);
    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    const r1Again = checkRateLimit(mockRequest('1.1.1.1'), 'p', 1);
    expect(r1Again.allowed).toBe(false);
  });

  it('uses different keys per prefix', () => {
    const req = mockRequest();
    checkRateLimit(req, 'prefix-a', 1);
    const b = checkRateLimit(req, 'prefix-b', 1);
    expect(b.allowed).toBe(true);
  });
});
