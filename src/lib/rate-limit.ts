/**
 * Simple in-memory rate limiter.
 * For production with multiple instances, use Redis or similar.
 */

const store = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60 * 1000; // 1 minute

function getKey(identifier: string, prefix: string): string {
  return `${prefix}:${identifier}`;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}

/** Check rate limit. Returns true if allowed, false if exceeded. */
export function checkRateLimit(
  request: Request,
  prefix: string,
  maxRequests: number
): { allowed: boolean; remaining: number } {
  const key = getKey(getClientIp(request), prefix);
  const now = Date.now();
  let entry = store.get(key);

  if (!entry) {
    entry = { count: 1, resetAt: now + WINDOW_MS };
    store.set(key, entry);
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (now > entry.resetAt) {
    entry = { count: 1, resetAt: now + WINDOW_MS };
    store.set(key, entry);
    return { allowed: true, remaining: maxRequests - 1 };
  }

  entry.count++;
  if (entry.count > maxRequests) {
    return { allowed: false, remaining: 0 };
  }
  return { allowed: true, remaining: maxRequests - entry.count };
}

/** Cleanup old entries periodically to prevent memory leak */
function cleanup() {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) store.delete(key);
  }
}
if (typeof setInterval !== 'undefined') {
  setInterval(cleanup, 5 * 60 * 1000); // every 5 min
}
