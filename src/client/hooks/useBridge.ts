/**
 * The request lifecycle for one bridge call: idle → loading → result or error. The new result is
 * swapped in inside a View Transition (when the browser has one and motion is allowed), so the
 * triage tag drops into place instead of popping.
 */
import { useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import type { BridgeRequest } from '../../shared/schemas/intake';
import type { BridgeResponse } from '../../shared/schemas/plan';
import { ApiError, postBridge, type ApiFailure } from '../lib/api';

/** Where one request stands. */
export type BridgeState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; result: BridgeResponse; request: BridgeRequest }
  | { status: 'error'; reason: ApiFailure };

/** Runs `update` inside a view transition when one is available and motion is welcome. */
export function withTransition(update: () => void): void {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || typeof document.startViewTransition !== 'function') {
    update();
    return;
  }
  document.startViewTransition(() => {
    flushSync(update);
  });
}

/** The bridge state with its two actions. */
export interface BridgeController {
  state: BridgeState;
  submit: (request: BridgeRequest) => Promise<void>;
  reset: () => void;
}

/** The bridge state, `submit(request)` and `reset()`. */
export function useBridge(send: typeof postBridge = postBridge): BridgeController {
  const [state, setState] = useState<BridgeState>({ status: 'idle' });
  const submit = useCallback(
    async (request: BridgeRequest) => {
      setState({ status: 'loading' });
      try {
        const result = await send(request);
        withTransition(() => {
          setState({ status: 'done', result, request });
        });
      } catch (error) {
        setState({ status: 'error', reason: error instanceof ApiError ? error.reason : 'network' });
      }
    },
    [send],
  );
  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);
  return { state, submit, reset };
}
