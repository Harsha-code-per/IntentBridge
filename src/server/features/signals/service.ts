/**
 * Gathers live signals for one request: the weather where the user is (when they shared a
 * location) and verdicts on any advice or rumour they quoted. Never throws: a dead provider is
 * logged and the plan goes out without that signal.
 */
import type { UserContext } from '../../../shared/schemas/context';
import type { Signal } from '../../../shared/schemas/plan';
import type { Situation } from '../../../shared/schemas/situation';
import { describeError } from '../../lib/errors';
import type { Logger } from '../../lib/logger';
import type { ClaimChecker, WeatherProvider } from './types';
import { weatherSignal } from './weather-rules';

/** Providers the signals service needs. */
export interface SignalDeps {
  weather: WeatherProvider;
  claims: ClaimChecker;
  logger: Logger;
}

/** Gathers the live signals for one request. */
export type GatherSignals = (
  situation: Situation,
  text: string,
  context: UserContext,
) => Promise<Signal[]>;

/** Creates the signals function used by the bridge feature. */
export function createSignals(deps: SignalDeps): GatherSignals {
  const weatherFor = async (context: UserContext): Promise<Signal[]> => {
    if (!context.location) return [];
    try {
      return [
        weatherSignal(await deps.weather.current(context.location.lat, context.location.lon)),
      ];
    } catch (error) {
      deps.logger.warn('weather unavailable', { reason: describeError(error) });
      return [];
    }
  };
  return async (situation, text, context) => {
    const claims = situation.claims.map((c) => c.text);
    const [weather, verdicts] = await Promise.all([
      weatherFor(context),
      deps.claims.check({ text, claims, language: context.language }),
    ]);
    return [...verdicts, ...weather];
  };
}
