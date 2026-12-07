/**
 * Browser hardening on every response: strict CSP, HSTS, nosniff, no framing, a tight
 * Permissions-Policy. Policy values live in config/security-policy.ts; this file only applies them
 * through Hono's built-in `secureHeaders` (no custom header code to get wrong).
 */
import type { MiddlewareHandler } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import {
  CONTENT_SECURITY_POLICY,
  HSTS_MAX_AGE_SECONDS,
  PERMISSIONS_POLICY,
} from '../config/security-policy';

/** Middleware that sets the full security header set. */
export function securityHeaders(): MiddlewareHandler {
  return secureHeaders({
    contentSecurityPolicy: CONTENT_SECURITY_POLICY,
    strictTransportSecurity: `max-age=${String(HSTS_MAX_AGE_SECONDS)}; includeSubDomains; preload`,
    xFrameOptions: 'DENY',
    referrerPolicy: 'strict-origin-when-cross-origin',
    crossOriginOpenerPolicy: 'same-origin',
    crossOriginResourcePolicy: 'same-origin',
    permissionsPolicy: {
      camera: [...PERMISSIONS_POLICY.camera],
      microphone: [...PERMISSIONS_POLICY.microphone],
      geolocation: [...PERMISSIONS_POLICY.geolocation],
      payment: [],
      usb: [],
    },
  });
}
