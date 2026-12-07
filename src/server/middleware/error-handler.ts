/**
 * The one place errors turn into responses. AppErrors keep their status and safe message; anything
 * unexpected is logged with context and answered with a generic 500, so internals never leak.
 */
import type { Context, ErrorHandler, NotFoundHandler } from 'hono';
import { HTTP_STATUS } from '../config/http';
import { AppError, describeError } from '../lib/errors';
import type { Logger } from '../lib/logger';

/** JSON error body shared with the client (src/shared/schemas/api.ts). */
function errorBody(code: string, message: string): { error: { code: string; message: string } } {
  return { error: { code, message } };
}

/** Central `app.onError` handler. */
export function errorHandler(logger: Logger): ErrorHandler {
  return (error: Error, c: Context) => {
    if (error instanceof AppError) {
      logger.info('request refused', { path: c.req.path, code: error.code, status: error.status });
      return c.json(errorBody(error.code, error.message), error.status);
    }
    logger.error('unhandled error', { path: c.req.path, error: describeError(error) });
    return c.json(
      errorBody('internal', 'Something went wrong. Please try again.'),
      HTTP_STATUS.internal,
    );
  };
}

/** `app.notFound` handler for unknown API routes. */
export const notFound: NotFoundHandler = (c) =>
  c.json(errorBody('not_found', 'No such endpoint.'), HTTP_STATUS.notFound);
