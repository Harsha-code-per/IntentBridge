/**
 * Turns a zod schema into the JSON Schema Gemini's structured output expects, so the model is
 * asked for exactly the shape the server will validate (one source of truth).
 */
import { z } from 'zod';

/** JSON Schema for `schema`, without the `$schema` marker Gemini does not accept. */
export function toResponseSchema(schema: z.ZodType): Record<string, unknown> {
  const json: Record<string, unknown> = { ...z.toJSONSchema(schema, { io: 'output' }) };
  delete json.$schema;
  return json;
}
