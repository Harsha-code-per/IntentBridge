/**
 * The single error type the API raises on purpose. It carries an HTTP status, a stable machine
 * code and a message that is safe to show a user. Anything else that reaches the central handler
 * (middleware/error-handler.ts) is logged in full and answered with a generic 500.
 */
import { HTTP_STATUS, type HttpStatus } from '../config/http';

/** Stable codes the client switches on; never free text. */
export type ErrorCode =
  | 'bad_request'
  | 'forbidden_origin'
  | 'not_found'
  | 'payload_too_large'
  | 'unsupported_media'
  | 'rate_limited'
  | 'upstream_failed'
  | 'internal';

/** An expected failure with a user-safe message. */
export class AppError extends Error {
  readonly status: HttpStatus;
  readonly code: ErrorCode;

  constructor(status: HttpStatus, code: ErrorCode, publicMessage: string) {
    super(publicMessage);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }
}

/** Shorthands for the failures handlers raise most, so call sites read as intent. */
export const fail = {
  badRequest: (message: string): AppError =>
    new AppError(HTTP_STATUS.badRequest, 'bad_request', message),
  forbiddenOrigin: (): AppError =>
    new AppError(HTTP_STATUS.forbidden, 'forbidden_origin', 'Cross-site requests are not allowed.'),
  tooLarge: (): AppError =>
    new AppError(HTTP_STATUS.payloadTooLarge, 'payload_too_large', 'That upload is too large.'),
  rateLimited: (): AppError =>
    new AppError(HTTP_STATUS.tooManyRequests, 'rate_limited', 'Too many requests. Wait a minute.'),
  upstream: (service: string): AppError =>
    new AppError(HTTP_STATUS.unavailable, 'upstream_failed', `${service} did not answer in time.`),
} as const;

/** Narrows an unknown thrown value to a message for logs (never for users). */
export function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}
