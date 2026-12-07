/**
 * Caps request bodies before they are read, so an oversized upload costs nothing to refuse.
 * Uses Hono's built-in streaming `bodyLimit`; the limit itself is BODY_LIMIT.maxBytes.
 */
import type { MiddlewareHandler } from 'hono';
import { bodyLimit as honoBodyLimit } from 'hono/body-limit';
import { BODY_LIMIT } from '../config/limits';
import { fail } from '../lib/errors';

/** Middleware answering 413 for any body over the configured limit. */
export function bodyLimit(maxBytes: number = BODY_LIMIT.maxBytes): MiddlewareHandler {
  return honoBodyLimit({
    maxSize: maxBytes,
    onError: () => {
      throw fail.tooLarge();
    },
  });
}
