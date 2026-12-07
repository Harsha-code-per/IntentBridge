/** Live WeatherProvider over Open-Meteo (free, no key). The response is schema-checked before use. */
import { z } from 'zod';
import { ENDPOINTS } from '../../../config/signals';
import { fetchJson, type FetchFn } from '../../../lib/fetch-json';
import type { WeatherProvider } from '../types';

const responseSchema = z.object({
  current: z.object({ apparent_temperature: z.number(), precipitation: z.number() }),
});

/** Creates the Open-Meteo provider; `fetchFn` is injectable for tests. */
export function createOpenMeteoWeather(fetchFn?: FetchFn): WeatherProvider {
  return {
    async current(lat, lon) {
      const url = new URL(ENDPOINTS.openMeteo);
      url.search = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        current: 'apparent_temperature,precipitation',
      }).toString();
      const body = responseSchema.parse(await fetchJson(url.toString(), 'Open-Meteo', fetchFn));
      return {
        feelsLikeC: body.current.apparent_temperature,
        precipitationMm: body.current.precipitation,
      };
    },
  };
}
