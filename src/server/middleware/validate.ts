/**
 * Reads a JSON body and checks it against a zod schema from src/shared/schemas. Malformed JSON and
 * schema violations both become a 400 with a short, safe message naming the first bad field.
 */
import type { Context } from 'hono';
import type { z } from 'zod';
import { fail } from '../lib/errors';

/** Parses and validates the request body; throws AppError(400) on any problem. */
export async function readJson<S extends z.ZodType>(c: Context, schema: S): Promise<z.infer<S>> {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch (error) {
    throw Object.assign(fail.badRequest('The request body must be JSON.'), { cause: error });
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join('.');
    const field = path ? path : 'body';
    throw fail.badRequest(`Invalid ${field}: ${issue?.message ?? 'unexpected value'}.`);
  }
  return result.data;
}
