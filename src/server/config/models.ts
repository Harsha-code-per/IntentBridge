/**
 * Default Gemini model chain, fastest and cheapest first. The chain stops at the first model that
 * returns schema-valid JSON (services/ai/gemini-model.ts). Overridable with GEMINI_MODELS.
 */
export const DEFAULT_MODEL_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash',
] as const;
