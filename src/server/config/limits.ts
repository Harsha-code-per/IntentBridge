/**
 * Every number with a meaning: sizes, timeouts, rates and cache budgets. Kept in one place so
 * security, efficiency and the docs (SECURITY.md, EFFICIENCY.md) quote the same values.
 */

const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;
const KIB = 1_024;
const MIB = KIB * KIB;

/** Time units shared by every module that schedules or expires something. */
export const TIME = { secondMs: SECOND_MS, minuteMs: MINUTE_MS, hourMs: 60 * MINUTE_MS } as const;

/** Request size limits, checked before any parsing. */
export const BODY_LIMIT = {
  /** Whole JSON body, including one base64 photo or voice note. */
  maxBytes: 6 * MIB,
  /** Free text the user typed or pasted (a long medical history fits). */
  maxTextChars: 8_000,
  /** One attachment after base64 decoding. */
  maxAttachmentBytes: 4 * MIB,
  /** Photos and voice notes per request. */
  maxAttachments: 3,
} as const;

/** Per-client request budget for the API. */
export const RATE_LIMIT = {
  windowMs: MINUTE_MS,
  maxRequests: 20,
  maxTrackedClients: 5_000,
} as const;

/** Gemini call budget. The SDK rejects timeouts under 10 s, so 10 s is the floor, not a guess. */
export const AI_LIMITS = {
  timeoutMs: 10 * SECOND_MS,
  minSdkTimeoutMs: 10 * SECOND_MS,
  retriesPerModel: 1,
  temperature: 0.2,
  maxOutputTokens: 2_048,
} as const;

/** Outbound HTTP calls to public data APIs (weather, fact checks). */
export const FETCH_LIMITS = { timeoutMs: 4 * SECOND_MS } as const;

/** In-memory LRU caches: answers are reused for identical requests, live data for a short while. */
export const CACHE_LIMITS = {
  aiEntries: 200,
  aiTtlMs: 30 * MINUTE_MS,
  signalEntries: 300,
  signalTtlMs: 10 * MINUTE_MS,
} as const;
