/** Interface timings and sizes, named once (see config/input-limits.ts in shared for input limits). */

/** CPR: the AHA rate of 100–120 a minute; 110 sits in the middle. 30 compressions per cycle. */
export const CPR = {
  beatsPerMinute: 110,
  compressionsPerCycle: 30,
  toneHz: 880,
  toneMs: 60,
  volume: 0.25,
} as const;

/** Network budget for one bridge request (the server's AI chain finishes well inside it). */
export const REQUEST_TIMEOUT_MS = 45_000;

/** JPEG quality for downscaled photos. */
export const PHOTO_QUALITY = 0.82;

/** One minute and one second, for the countdown. */
export const MINUTE_MS = 60_000;
export const SECONDS_PER_MINUTE = 60;
export const SECOND_MS = 1_000;

/** Urgency meter bands (0–100): below `low` is calm, above `high` is alarming. */
export const URGENCY_METER = { low: 40, high: 80 } as const;

/** Location is rounded to 2 decimals (about 1 km) before it leaves the phone. */
export const LOCATION_ROUNDING = 100;

/** HTTP statuses the client reacts to. */
export const HTTP_STATUS = { badRequest: 400, tooManyRequests: 429 } as const;

/**
 * The landing page's 3D lifeline (lib/lifeline-path.ts, lib/lifeline-scene.ts). Lengths are scene
 * units; the camera frames about ±3 units vertically. `stagger` is how far ahead the top of the
 * line straightens compared with the bottom.
 */
export const LIFELINE = {
  points: 64,
  halfHeight: 2.6,
  beatAt: 0.5,
  beatWidth: 0.1,
  beatHeight: 1,
  stagger: 0.6,
  tubeRadius: 0.11,
  tubeSegments: 320,
  tubeSides: 20,
  /** Portion of the hero's scroll used to untangle; the rest holds the straight line. */
  untangleShare: 0.85,
  /** Each frame moves this share of the way to the scroll target, for a soft follow. */
  follow: 0.12,
  maxPixelRatio: 2,
} as const;
