/**
 * The AI port. Features ask for "JSON matching this schema" and never see an SDK. Implementations:
 * gemini-model.ts (live, model chain), fixture-model.ts (recorded answers for e2e and offline demos)
 * and cached-model.ts (decorator). The composition root (src/server/app.ts) picks one.
 * Pattern: Port and Adapters, with a Decorator for caching.
 */
import type { z } from 'zod';

/** One piece of model input: text, or inline media as base64. */
export type AiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

/** A structured-output request. `task` names the job for logs, fixtures and cache keys. */
export interface JsonTask<S extends z.ZodType> {
  task: string;
  system: string;
  parts: readonly AiPart[];
  schema: S;
}

/** Produces schema-valid JSON or throws; callers fall back to rules on any throw. */
export interface JsonModel {
  readonly name: string;
  generate<S extends z.ZodType>(task: JsonTask<S>): Promise<z.infer<S>>;
}
