/**
 * Runs several ClaimCheckers side by side and merges their verdicts. One checker failing (a quota
 * error, a timeout) is logged and skipped; the others still answer. Pattern: Composite.
 */
import { describeError } from '../../../lib/errors';
import type { Logger } from '../../../lib/logger';
import type { ClaimChecker } from '../types';

/** Combines `checkers` into one. */
export function composeCheckers(checkers: readonly ClaimChecker[], logger: Logger): ClaimChecker {
  return {
    name: checkers.map((c) => c.name).join('+'),
    async check(input) {
      const settled = await Promise.allSettled(checkers.map((c) => c.check(input)));
      return settled.flatMap((result, i) => {
        if (result.status === 'fulfilled') return result.value;
        logger.warn('claim checker failed', {
          checker: checkers[i]?.name,
          reason: describeError(result.reason),
        });
        return [];
      });
    },
  };
}
