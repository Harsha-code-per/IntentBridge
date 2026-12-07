/** Caching decorator for any WeatherProvider, keyed by location rounded to about 1 km. */
import { LOCATION_PRECISION } from '../../../config/signals';
import type { LruCache } from '../../../lib/cache';
import type { WeatherNow, WeatherProvider } from '../types';

/** Wraps `inner` so nearby requests within the TTL reuse one answer. */
export function withWeatherCache(
  inner: WeatherProvider,
  cache: LruCache<WeatherNow>,
): WeatherProvider {
  return {
    async current(lat, lon) {
      const key = `${lat.toFixed(LOCATION_PRECISION)},${lon.toFixed(LOCATION_PRECISION)}`;
      const hit = cache.get(key);
      if (hit) return hit;
      const now = await inner.current(lat, lon);
      cache.set(key, now);
      return now;
    },
  };
}
