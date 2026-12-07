import { describe, expect, it, vi } from 'vitest';
import { LruCache } from '../../../src/server/lib/cache';
import { fingerprint } from '../../../src/server/lib/hash';
import { AppError, describeError, fail } from '../../../src/server/lib/errors';
import { createLogger } from '../../../src/server/lib/logger';
import { fetchJson, type FetchFn } from '../../../src/server/lib/fetch-json';

describe('LruCache', () => {
  it('expires entries and evicts the least recently used', () => {
    let now = 0;
    const cache = new LruCache<string>({ maxEntries: 2, ttlMs: 100 }, () => now);
    cache.set('a', '1');
    cache.set('b', '2');
    expect(cache.get('a')).toBe('1');
    cache.set('c', '3');
    expect(cache.get('b')).toBeUndefined();
    expect(cache.size).toBe(2);
    now = 100;
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('missing')).toBeUndefined();
  });
});

describe('fingerprint', () => {
  it('ignores key order and differs for different content', () => {
    expect(fingerprint({ a: 1, b: [{ y: 2, x: 1 }] })).toBe(
      fingerprint({ b: [{ x: 1, y: 2 }], a: 1 }),
    );
    expect(fingerprint({ a: 1 })).not.toBe(fingerprint({ a: 2 }));
  });
});

describe('errors', () => {
  it('carries status, code and a safe message', () => {
    const error = fail.rateLimited();
    expect(error).toBeInstanceOf(AppError);
    expect([error.status, error.code]).toEqual([429, 'rate_limited']);
    expect(fail.upstream('X').message).toBe('X did not answer in time.');
    expect(describeError(new TypeError('bad'))).toBe('TypeError: bad');
    expect(describeError('plain')).toBe('plain');
  });
});

describe('logger', () => {
  it('writes JSON lines at or above the level with Cloud Logging severities', () => {
    const sink = vi.fn();
    const logger = createLogger('info', sink);
    logger.debug('hidden');
    logger.info('shown', { n: 1 });
    logger.warn('careful');
    logger.error('broken');
    expect(
      sink.mock.calls.map((c) => (JSON.parse(String(c[0])) as { severity: string }).severity),
    ).toEqual(['INFO', 'WARNING', 'ERROR']);
    expect(JSON.parse(String(sink.mock.calls[0]?.[0]))).toEqual({
      severity: 'INFO',
      message: 'shown',
      n: 1,
    });
  });

  it('defaults to stdout and stderr', () => {
    const out = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const logger = createLogger('debug');
    logger.debug('d');
    logger.error('e');
    expect(out).toHaveBeenCalledTimes(1);
    expect(err).toHaveBeenCalledTimes(1);
  });
});

describe('fetchJson', () => {
  it('returns JSON, and maps network errors and non-2xx answers to a 503 AppError', async () => {
    const ok = vi
      .fn()
      .mockResolvedValue({ ok: true, json: () => Promise.resolve({ a: 1 }) }) as unknown as FetchFn;
    await expect(fetchJson('https://x.test', 'X', ok)).resolves.toEqual({ a: 1 });
    const status = vi.fn().mockResolvedValue({ ok: false }) as unknown as FetchFn;
    await expect(fetchJson('https://x.test', 'X', status)).rejects.toMatchObject({ status: 503 });
    const down = vi.fn().mockRejectedValue(new Error('ECONNRESET')) as unknown as FetchFn;
    await expect(fetchJson('https://x.test', 'X', down)).rejects.toMatchObject({
      code: 'upstream_failed',
    });
  });
});
