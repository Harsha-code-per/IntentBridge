/**
 * The client side of the API contract. Responses are validated with the shared zod schemas, so a
 * server change that breaks the contract fails loudly here instead of rendering nonsense.
 */
import './zod-setup';
import { bridgeResponseSchema, type BridgeResponse } from '../../shared/schemas/plan';
import type { BridgeRequest } from '../../shared/schemas/intake';
import { HTTP_STATUS, REQUEST_TIMEOUT_MS } from '../config/ui';

/** Why a request failed, in terms the UI can act on. */
export type ApiFailure = 'busy' | 'invalid' | 'network';

/** A failed API call with a reason the UI can show. */
export class ApiError extends Error {
  constructor(readonly reason: ApiFailure) {
    super(reason);
    this.name = 'ApiError';
  }
}

function failureFor(status: number): ApiFailure {
  if (status === HTTP_STATUS.tooManyRequests) return 'busy';
  return status === HTTP_STATUS.badRequest ? 'invalid' : 'network';
}

/** POSTs a bridge request and returns the validated action card. */
export async function postBridge(
  request: BridgeRequest,
  fetchFn: typeof fetch = fetch,
): Promise<BridgeResponse> {
  const response = await fetchFn('/api/bridge', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }).catch((error: unknown) => {
    throw Object.assign(new ApiError('network'), { cause: error });
  });
  if (!response.ok) throw new ApiError(failureFor(response.status));
  return bridgeResponseSchema.parse(await response.json());
}
