/**
 * Turns current weather into a signal: extreme heat or heavy rain change the plan (cooling,
 * travel time). Thresholds follow IMD heat-wave and heavy-rain bands; see config/signals.ts.
 */
import type { Signal } from '../../../shared/schemas/plan';
import { WEATHER_THRESHOLDS } from '../../config/signals';
import type { WeatherNow } from './types';

const SOURCE = { name: 'Open-Meteo', url: 'https://open-meteo.com/' };

/** The signal for `now`. */
export function weatherSignal(now: WeatherNow): Signal {
  const feels = `${String(Math.round(now.feelsLikeC))} °C`;
  if (now.feelsLikeC >= WEATHER_THRESHOLDS.extremeHeatC) {
    return {
      kind: 'weather',
      status: 'warning',
      title: `Extreme heat: feels like ${feels}`,
      detail: 'Keep everyone in shade and give water. Heat makes shock and heatstroke worse.',
      source: SOURCE,
    };
  }
  if (now.precipitationMm >= WEATHER_THRESHOLDS.heavyRainMm) {
    return {
      kind: 'weather',
      status: 'warning',
      title: 'Heavy rain right now',
      detail: 'Expect slow roads and waterlogging. Call for help early and avoid flooded streets.',
      source: SOURCE,
    };
  }
  return {
    kind: 'weather',
    status: 'ok',
    title: `Weather: feels like ${feels}`,
    detail: 'No weather alert where you are.',
    source: SOURCE,
  };
}
