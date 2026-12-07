/**
 * Live-signal settings: weather thresholds and public API endpoints. IMD calls 40 °C+ a heat-wave
 * condition in the plains, and 7.6–35.5 mm in a day "moderate" rain; 10 mm in one hour is heavy.
 */

/** When weather becomes a warning. */
export const WEATHER_THRESHOLDS = { extremeHeatC: 40, heavyRainMm: 10 } as const;

/** Coordinates are rounded to this many decimals for caching (about 1 km). */
export const LOCATION_PRECISION = 2;

/** Public endpoints (no key for Open-Meteo; the Fact Check key comes from the environment). */
export const ENDPOINTS = {
  openMeteo: 'https://api.open-meteo.com/v1/forecast',
  factCheck: 'https://factchecktools.googleapis.com/v1alpha1/claims:search',
} as const;
