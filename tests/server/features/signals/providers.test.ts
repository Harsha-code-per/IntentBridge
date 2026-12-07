import { describe, expect, it, vi } from 'vitest';
import { createOpenMeteoWeather } from '../../../../src/server/features/signals/providers/open-meteo-weather';
import { createFactCheckApi } from '../../../../src/server/features/signals/providers/fact-check-api';
import type { FetchFn } from '../../../../src/server/lib/fetch-json';

const json = (body: unknown, ok = true) =>
  vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) }) as unknown as FetchFn &
    ReturnType<typeof vi.fn>;

describe('Open-Meteo provider', () => {
  it('asks for current feels-like temperature and rain, and maps the answer', async () => {
    const fetchFn = json({ current: { apparent_temperature: 41.2, precipitation: 0.4 } });
    await expect(createOpenMeteoWeather(fetchFn).current(22.57, 88.36)).resolves.toEqual({
      feelsLikeC: 41.2,
      precipitationMm: 0.4,
    });
    const url = new URL(String(fetchFn.mock.calls[0]?.[0]));
    expect(url.hostname).toBe('api.open-meteo.com');
    expect(url.searchParams.get('current')).toBe('apparent_temperature,precipitation');
  });

  it('rejects a malformed answer', async () => {
    await expect(createOpenMeteoWeather(json({ nope: 1 })).current(0, 0)).rejects.toThrow();
  });
});

describe('Fact Check Tools provider', () => {
  const review = (rating: string) => ({
    claims: [
      {
        text: 'Onion cures snakebite',
        claimReview: [
          {
            publisher: { name: 'PIB Fact Check' },
            url: 'https://factcheck.pib.gov.in/x',
            textualRating: rating,
          },
        ],
      },
    ],
  });

  it('turns a "False" rating into a false signal citing the publisher', async () => {
    const fetchFn = json(review('False'));
    const [signal] = await createFactCheckApi('KEY', fetchFn).check({
      text: '',
      claims: ['onion cures snakebite'],
      language: 'en',
    });
    expect(signal).toMatchObject({
      status: 'false',
      detail: 'Reviewed by PIB Fact Check.',
      source: { url: 'https://factcheck.pib.gov.in/x' },
    });
    expect(new URL(String(fetchFn.mock.calls[0]?.[0])).searchParams.get('query')).toBe(
      'onion cures snakebite',
    );
  });

  it('marks other ratings unverified and skips claims nobody reviewed', async () => {
    expect(
      (
        await createFactCheckApi('K', json(review('Partly true'))).check({
          text: '',
          claims: ['c'],
          language: 'en',
        })
      )[0]?.status,
    ).toBe('unverified');
    expect(
      await createFactCheckApi('K', json({})).check({ text: '', claims: ['c'], language: 'en' }),
    ).toEqual([]);
  });
});
