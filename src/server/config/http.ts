/**
 * The one table of HTTP status codes the API uses. Handlers and middleware name a status
 * (`HTTP_STATUS.tooManyRequests`) instead of writing a number, so every status path is greppable
 * and the tests in tests/server/http.test.ts can walk all of them.
 */
export const HTTP_STATUS = {
  ok: 200,
  badRequest: 400,
  forbidden: 403,
  notFound: 404,
  payloadTooLarge: 413,
  unsupportedMediaType: 415,
  unprocessable: 422,
  tooManyRequests: 429,
  internal: 500,
  unavailable: 503,
} as const;

/** A status code the API is allowed to return. */
export type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];
