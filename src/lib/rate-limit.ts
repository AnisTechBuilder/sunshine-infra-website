/**
 * Lightweight in-memory sliding-window rate limiter per client IP.
 * Protects /api/enquiries against burst spam in single-instance / dev runtimes.
 * For multi-region Vercel production, back this with Upstash Redis or Supabase RPC.
 */

interface RateLimitBucket {
  timestamps: number[];
}

const DEFAULT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_REQUESTS = 5;

const globalStore = globalThis as typeof globalThis & {
  __sunshineEnquiryRateLimit?: Map<string, RateLimitBucket>;
};

const buckets = globalStore.__sunshineEnquiryRateLimit ?? new Map<string, RateLimitBucket>();
if (!globalStore.__sunshineEnquiryRateLimit) {
  globalStore.__sunshineEnquiryRateLimit = buckets;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkEnquiryRateLimit(
  ipKey: string,
  maxRequests = DEFAULT_MAX_REQUESTS,
  windowMs = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = buckets.get(ipKey);
  const recent = existing ? existing.timestamps.filter((ts) => ts > cutoff) : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(ipKey, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  buckets.set(ipKey, { timestamps: recent });

  // Prevent unbounded map growth in long-running servers
  if (buckets.size > 5000) {
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(key);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}
