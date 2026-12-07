/**
 * Refuses cross-site state-changing requests (CSRF defence without cookies or tokens). A browser
 * POST must come from this site's own origin or an explicitly allowed one; an Origin header that
 * cannot be parsed is refused with 403, never a 500. "Own" compares hosts, not schemes: Cloud Run
 * ends TLS at its front end, so the app sees http:// while the browser sends an https:// Origin.
 */
import type { MiddlewareHandler } from 'hono';
import { fail } from '../lib/errors';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function originOf(value: string): string | undefined {
  return URL.canParse(value) ? new URL(value).origin : undefined;
}

/** Middleware allowing writes only from the request's own origin or `allowedOrigins`. */
export function sameOrigin(allowedOrigins: readonly string[]): MiddlewareHandler {
  const allowed = new Set(allowedOrigins.map(originOf).filter(Boolean));
  return async (c, next) => {
    if (SAFE_METHODS.has(c.req.method)) return next();
    if (c.req.header('sec-fetch-site') === 'cross-site') throw fail.forbiddenOrigin();
    const header = c.req.header('origin');
    if (header === undefined) return next();
    const origin = originOf(header);
    const own = origin !== undefined && new URL(origin).host === new URL(c.req.url).host;
    if (origin === undefined || (!own && !allowed.has(origin))) {
      throw fail.forbiddenOrigin();
    }
    return next();
  };
}
