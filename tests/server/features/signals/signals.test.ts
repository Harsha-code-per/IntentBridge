import { describe, expect, it, vi } from 'vitest';
import { createSignals } from '../../../../src/server/features/signals/service';
import { weatherSignal } from '../../../../src/server/features/signals/weather-rules';
import { mythChecker } from '../../../../src/server/features/signals/providers/myth-checker';
import { composeCheckers } from '../../../../src/server/features/signals/providers/composite-checker';
import { withWeatherCache } from '../../../../src/server/features/signals/providers/cached-weather';
import type { ClaimChecker, WeatherProvider } from '../../../../src/server/features/signals/types';
import { LruCache } from '../../../../src/server/lib/cache';
import { silentLogger } from '../../../../src/server/lib/logger';
import { context, situation } from '../../helpers';

const claimInput = (text: string, claims: string[] = []) => ({
  text,
  claims,
  language: 'en' as const,
});

describe('weather rules', () => {
  it('warns about extreme heat, then heavy rain, otherwise reports calm weather', () => {
    expect(weatherSignal({ feelsLikeC: 44.4, precipitationMm: 30 })).toMatchObject({
      status: 'warning',
      title: 'Extreme heat: feels like 44 °C',
    });
    expect(weatherSignal({ feelsLikeC: 29, precipitationMm: 12 })).toMatchObject({
      status: 'warning',
      title: 'Heavy rain right now',
    });
    expect(weatherSignal({ feelsLikeC: 25, precipitationMm: 0 })).toMatchObject({ status: 'ok' });
  });
});

describe('myth checker', () => {
  it('flags dangerous forwards in English and Hinglish', async () => {
    const titles = async (text: string) =>
      (await mythChecker.check(claimInput(text))).map((s) => s.title);
    expect(await titles('Grandma says put toothpaste on the burn')).toEqual([
      'Myth: toothpaste, butter, oil or ice on a burn',
    ]);
    expect(await titles('tie a tight band above the snake bite')).toHaveLength(1);
    expect(await titles('mirgi aaye to chappal sungha do')).toHaveLength(1);
    expect(await titles('make him vomit, he drank pesticide')).toHaveLength(1);
    expect(await titles('he fainted, give water to him')).toHaveLength(1);
    expect(await titles('she is awake now and asked for water')).toHaveLength(0);
    expect(await titles('he is unconscious, give him water')).toHaveLength(1);
    expect(await titles('do cough CPR if heart attack')).toHaveLength(1);
    expect(await titles('cool the burn with running water')).toEqual([]);
  });

  it('also reads claims isolated by the intake layer', async () => {
    expect(await mythChecker.check(claimInput('', ['apply butter on burns']))).toHaveLength(1);
  });
});

describe('composite checker', () => {
  it('merges verdicts and skips a failing checker with a log', async () => {
    const warn = vi.fn();
    const broken: ClaimChecker = {
      name: 'broken',
      check: () => Promise.reject(new Error('quota')),
    };
    const combined = composeCheckers([mythChecker, broken], { ...silentLogger, warn });
    expect(combined.name).toBe('myths+broken');
    expect(await combined.check(claimInput('ice on the burn'))).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith('claim checker failed', {
      checker: 'broken',
      reason: 'Error: quota',
    });
  });
});

describe('cached weather', () => {
  it('reuses one answer for nearby points', async () => {
    const current = vi.fn().mockResolvedValue({ feelsLikeC: 30, precipitationMm: 0 });
    const weather = withWeatherCache({ current }, new LruCache({ maxEntries: 5, ttlMs: 1000 }));
    await weather.current(22.5726, 88.3639);
    await weather.current(22.5701, 88.3612);
    expect(current).toHaveBeenCalledTimes(1);
  });
});

describe('signals service', () => {
  const weather: WeatherProvider = {
    current: () => Promise.resolve({ feelsLikeC: 42, precipitationMm: 0 }),
  };

  it('adds weather only when a location is shared, after the claim verdicts', async () => {
    const gather = createSignals({ weather, claims: mythChecker, logger: silentLogger });
    const s = situation({ claims: [{ text: 'put ice on burn', evidence: 'ice' }] });
    const withLocation = await gather(s, 'burn', context({ location: { lat: 22.5, lon: 88.3 } }));
    expect(withLocation.map((x) => x.kind)).toEqual(['claim', 'weather']);
    expect(await gather(situation(), 'burn', context())).toEqual([]);
  });

  it('survives a weather outage', async () => {
    const warn = vi.fn();
    const down: WeatherProvider = { current: () => Promise.reject(new Error('timeout')) };
    const gather = createSignals({
      weather: down,
      claims: mythChecker,
      logger: { ...silentLogger, warn },
    });
    expect(await gather(situation(), 'x', context({ location: { lat: 1, lon: 1 } }))).toEqual([]);
    expect(warn).toHaveBeenCalledWith('weather unavailable', { reason: 'Error: timeout' });
  });
});
