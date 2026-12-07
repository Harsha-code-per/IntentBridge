/**
 * The browser policy, written as the exact Content-Security-Policy the server sends, one rule per
 * line with its reason. Everything is first-party: scripts, styles and fonts are bundled and
 * self-hosted, and the only extra sources are local blobs for photo and voice-note previews.
 */
const CSP_RULES = [
  "default-src 'self'", // anything not named below: our own origin only
  "script-src 'self'", // bundled scripts only, so no inline code and no eval
  "style-src 'self'", // bundled stylesheets only
  "font-src 'self'", // Archivo and Noto are served from our own origin
  "img-src 'self' data: blob:", // a picked photo is previewed from a local blob
  "media-src 'self' blob:", // a recorded voice note plays back from a local blob
  "connect-src 'self'", // the page talks to our own API and nothing else
  "object-src 'none'", // no plugins
  "base-uri 'none'", // a stray <base> cannot redirect relative links
  "form-action 'self'",
  "frame-ancestors 'none'", // never shown inside another site's frame
  'upgrade-insecure-requests',
] as const;

export const CONTENT_SECURITY_POLICY = CSP_RULES.join('; ');

/** Browser features the app needs: photos, voice notes and (opt-in) location for weather. */
export const ALLOWED_FEATURES = ['camera', 'microphone', 'geolocation'] as const;

/** HSTS for two years, the preload list's minimum. */
export const STRICT_TRANSPORT = `max-age=${String(2 * 365 * 24 * 60 * 60)}; includeSubDomains; preload`;
