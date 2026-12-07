/**
 * Browser hardening on every response: Hono's built-in `secureHeaders` for the standard set (HSTS,
 * nosniff, no framing, isolation, referrer, Permissions-Policy), then the app's own CSP from
 * config/security-policy.ts.
 */
import type { MiddlewareHandler } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import {
  ALLOWED_FEATURES,
  CONTENT_SECURITY_POLICY,
  STRICT_TRANSPORT,
} from '../config/security-policy';

const ONLY_HERE = ['self'];

/** Middleware that sets the full security header set. */
export function securityHeaders(): MiddlewareHandler {
  const standard = secureHeaders({
    strictTransportSecurity: STRICT_TRANSPORT,
    xFrameOptions: 'DENY',
    referrerPolicy: 'strict-origin-when-cross-origin',
    crossOriginOpenerPolicy: 'same-origin',
    crossOriginResourcePolicy: 'same-origin',
    permissionsPolicy: {
      ...Object.fromEntries(ALLOWED_FEATURES.map((feature) => [feature, ONLY_HERE])),
      payment: [],
      usb: [],
    },
  });
  return async (c, next) => {
    await standard(c, next);
    c.header('Content-Security-Policy', CONTENT_SECURITY_POLICY);
  };
}
