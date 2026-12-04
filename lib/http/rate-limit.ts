/**
 * Per-instance, in-memory sliding-window limiter: only timestamps in RAM, no personal data stored.
 * Enough to stop accidental floods and cheap spam on unauthenticated mutations; durable/global
 * limits belong at the ingress proxy. Trusts a proxy-sanitized X-Forwarded-For.
 */
export type RateLimiter = { limited: (key: string) => boolean };

const CAPACITY = 5000;
const buckets = new Set<Map<string, number[]>>();

export function createRateLimiter(windowMs: number, maxPerWindow: number): RateLimiter {
  const hits = new Map<string, number[]>();
  buckets.add(hits);
  return {
    limited(key) {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      recent.push(now);
      hits.set(key, recent);
      if (hits.size > CAPACITY) hits.clear();
      return recent.length > maxPerWindow;
    },
  };
}

/** Client key for a request; proxies must sanitize X-Forwarded-For to a single trusted value. */
export function clientKey(headers: Pick<Headers, "get">): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Test-only: reset every live limiter (Vitest isolates module registries per test file). */
export function resetRateLimitsForTests(): void {
  for (const hits of buckets) hits.clear();
}
