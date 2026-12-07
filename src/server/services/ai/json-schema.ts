/**
 * Turns a zod schema into the JSON Schema Gemini's structured output expects, so the model is
 * asked for exactly the shape the server will validate (one source of truth). Only shape and
 * enums go to the model: size and range limits multiply the decoder's states until Gemini refuses
 * the schema ("too many states"), and zod enforces them on the answer anyway.
 */
import { z } from 'zod';

/** Keywords zod still checks after the answer arrives, so the model does not need them. */
const VALIDATION_ONLY = new Set([
  '$schema',
  'additionalProperties',
  'exclusiveMaximum',
  'exclusiveMinimum',
  'format',
  'maxItems',
  'maxLength',
  'maximum',
  'minItems',
  'minLength',
  'minimum',
  'pattern',
]);

function shapeOnly(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(shapeOnly);
  if (node === null || typeof node !== 'object') return node;
  const entries = Object.entries(node).filter(([key]) => !VALIDATION_ONLY.has(key));
  return Object.fromEntries(entries.map(([key, value]) => [key, shapeOnly(value)]));
}

/** JSON Schema for `schema`: structure, types and enums only. */
export function toResponseSchema(schema: z.ZodType): Record<string, unknown> {
  return shapeOnly(z.toJSONSchema(schema, { io: 'output' })) as Record<string, unknown>;
}
