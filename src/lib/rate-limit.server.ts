const buckets = new Map<string, number[]>();

/**
 * Lightweight sliding-window rate limiter per authenticated actor and operation.
 */
export function enforceRateLimit(
  userId: string,
  action: string,
  maxRequests: number,
  windowMs: number,
): void {
  const key = `${userId}:${action}`;
  const now = Date.now();
  const cutoff = now - windowMs;
  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    throw new Error("Too many requests. Please wait a moment before trying again.");
  }

  recent.push(now);
  buckets.set(key, recent);
}
