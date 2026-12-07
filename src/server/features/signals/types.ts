/**
 * Ports for live context. WeatherProvider: providers/open-meteo-weather.ts (live) wrapped by
 * providers/cached-weather.ts (decorator). ClaimChecker: providers/myth-checker.ts (local table),
 * providers/fact-check-api.ts (Google Fact Check Tools) and providers/composite-checker.ts, which
 * runs several. Pattern: Ports and Adapters, Decorator, Composite.
 */
import type { Language } from '../../../shared/schemas/context';
import type { Signal } from '../../../shared/schemas/plan';

/** Current conditions at a place, reduced to what changes first aid. */
export interface WeatherNow {
  feelsLikeC: number;
  precipitationMm: number;
}

/** Source of current weather. */
export interface WeatherProvider {
  current(lat: number, lon: number): Promise<WeatherNow>;
}

/** What a checker reads: the user's text and the claims the intake layer isolated. */
export interface ClaimInput {
  text: string;
  claims: readonly string[];
  language: Language;
}

/** Checks quoted advice, forwards and rumours; returns one signal per verdict. */
export interface ClaimChecker {
  readonly name: string;
  check(input: ClaimInput): Promise<Signal[]>;
}
