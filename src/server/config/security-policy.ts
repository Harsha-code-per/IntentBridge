/**
 * Content Security Policy and browser hardening headers, applied by middleware/security-headers.ts.
 * No inline script or style, no eval, no third-party origins: fonts and assets are self-hosted.
 */
export const CONTENT_SECURITY_POLICY = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'"],
  imgSrc: ["'self'", 'data:', 'blob:'],
  mediaSrc: ["'self'", 'blob:'],
  fontSrc: ["'self'"],
  connectSrc: ["'self'"],
  objectSrc: ["'none'"],
  baseUri: ["'none'"],
  formAction: ["'self'"],
  frameAncestors: ["'none'"],
  upgradeInsecureRequests: [],
};

/** Features the app uses (microphone for voice notes, geolocation for nearby help); everything else is off. */
export const PERMISSIONS_POLICY = {
  camera: ['self'],
  microphone: ['self'],
  geolocation: ['self'],
  payment: [],
  usb: [],
} as const;

/** Two years, the HSTS preload minimum. */
export const HSTS_MAX_AGE_SECONDS = 63_072_000;
