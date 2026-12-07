/**
 * Fixed-window rate limit per client, protecting the free-tier Gemini quota. The client is the
 * last X-Forwarded-For hop (the one Cloud Run's front end appends, which a caller cannot forge).
 * ponytail: in-memory per instance; Cloud Run is capped at one instance, move to Firestore or
 * Memorystore counters if that cap is ever raised.
 */
import type { Context, MiddlewareHandler } from 'hono';
import { RATE_LIMIT } from '../config/limits';
import { fail } from '../lib/errors';

interface Window {
  startedAt: number;
  count: number;
}

/** Client key from the trusted proxy hop, or a shared bucket when no proxy header exists. */
export function clientKey(c: Context): string {
  const hops = (c.req.header('x-forwarded-for') ?? '').split(',');
  const last = hops.at(-1)?.trim();
  return last ? last : 'direct';
}

/** Middleware allowing `maxRequests` per client per window, then 429. */
export function rateLimit(
  limits: { windowMs: number; maxRequests: number } = RATE_LIMIT,
  now: () => number = Date.now,
): MiddlewareHandler {
  const windows = new Map<string, Window>();
  return async (c, next) => {
    const key = clientKey(c);
    const time = now();
    const current = windows.get(key);
    const window =
      current && time - current.startedAt < limits.windowMs
        ? current
        : { startedAt: time, count: 0 };
    window.count += 1;
    windows.delete(key);
    windows.set(key, window);
    if (windows.size > RATE_LIMIT.maxTrackedClients) {
      const oldest = windows.keys().next().value;
      if (oldest !== undefined) windows.delete(oldest);
    }
    if (window.count > limits.maxRequests) throw fail.rateLimited();
    return next();
  };
}
