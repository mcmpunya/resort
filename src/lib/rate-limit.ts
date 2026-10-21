/**
 * In-memory sliding-window rate limiter (per API key).
 * Suited for the single-instance sandbox; swap for Redis in production.
 */

interface Bucket {
  hits: number[]; // timestamps (ms) inside current window
}

const buckets = new Map<string, Bucket>();

// periodic cleanup so the map does not grow unbounded
let lastSweep = Date.now();
function sweep(windowMs: number) {
  const now = Date.now();
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    bucket.hits = bucket.hits.filter((t) => now - t < windowMs);
    if (bucket.hits.length === 0) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number; // epoch ms when oldest hit expires
  retryAfterSec: number; // for Retry-After header (0 when allowed)
}

export function checkRateLimit(identifier: string, limit: number, windowMs = 60_000): RateLimitResult {
  sweep(windowMs);
  const now = Date.now();
  const bucket = buckets.get(identifier) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);

  const allowed = bucket.hits.length < limit;
  if (allowed) {
    bucket.hits.push(now);
    buckets.set(identifier, bucket);
  } else {
    buckets.set(identifier, bucket); // keep hits for reset calculation
  }

  const oldest = bucket.hits[0] ?? now;
  const resetAt = oldest + windowMs;
  const retryAfterSec = allowed ? 0 : Math.max(1, Math.ceil((resetAt - now) / 1000));

  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - bucket.hits.length),
    resetAt,
    retryAfterSec,
  };
}

export function peekUsage(identifier: string, windowMs = 60_000): number {
  const bucket = buckets.get(identifier);
  if (!bucket) return 0;
  const now = Date.now();
  return bucket.hits.filter((t) => now - t < windowMs).length;
}
