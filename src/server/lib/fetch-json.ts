/**
 * Outbound GET with a hard timeout, returning parsed JSON as `unknown` for the caller's schema to
 * check. Every public-data provider (weather, fact checks) goes through here, so no network call
 * can hang a request.
 */
import { FETCH_LIMITS } from '../config/limits';
import { fail } from './errors';

/** The fetch signature, injectable so providers are testable without the network. */
export type FetchFn = typeof fetch;

/** GETs `url` and returns its JSON body; throws an AppError on timeout or a non-2xx answer. */
export async function fetchJson(
  url: string,
  service: string,
  fetchFn: FetchFn = fetch,
): Promise<unknown> {
  const response = await fetchFn(url, {
    signal: AbortSignal.timeout(FETCH_LIMITS.timeoutMs),
    headers: { accept: 'application/json' },
  }).catch((error: unknown) => {
    throw Object.assign(fail.upstream(service), { cause: error });
  });
  if (!response.ok) throw fail.upstream(service);
  return response.json();
}
