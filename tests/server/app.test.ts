import { describe, expect, it, vi } from 'vitest';
import { createApp, type AppDeps } from '../../src/server/app';
import { HTTP_STATUS } from '../../src/server/config/http';
import { BODY_LIMIT, RATE_LIMIT } from '../../src/server/config/limits';
import { createMemoryStats } from '../../src/server/features/stats/repositories/memory';
import { silentLogger } from '../../src/server/lib/logger';
import type { BridgeResponse } from '../../src/shared/schemas/plan';

const ORIGIN = 'http://localhost';
const card = { headline: 'ok' } as BridgeResponse;

function app(overrides: Partial<AppDeps> = {}) {
  return createApp({
    bridge: () => Promise.resolve(card),
    stats: createMemoryStats(),
    logger: silentLogger,
    aiStatus: 'off',
    allowedOrigins: ['https://partner.test'],
    ...overrides,
  });
}

const post = (a: ReturnType<typeof app>, body: string, headers: Record<string, string> = {}) =>
  a.request('/api/bridge', {
    method: 'POST',
    body,
    headers: { 'content-type': 'application/json', origin: ORIGIN, ...headers },
  });

const valid = JSON.stringify({ text: 'chest pain' });

describe('HTTP API', () => {
  it('answers a valid bridge request with no-store and the security headers', async () => {
    const res = await post(app(), valid);
    expect(res.status).toBe(HTTP_STATUS.ok);
    expect(await res.json()).toEqual(card);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const csp = res.headers.get('content-security-policy') ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain('unsafe');
    expect(res.headers.get('strict-transport-security')).toMatch(/max-age=63072000/);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('permissions-policy')).toMatch(/microphone=\(self\)/);
  });

  it('refuses malformed JSON and schema violations with 400, never 500', async () => {
    const bad = await post(app(), '{not json');
    expect(bad.status).toBe(HTTP_STATUS.badRequest);
    expect(await bad.json()).toEqual({
      error: { code: 'bad_request', message: 'The request body must be JSON.' },
    });
    const empty = await post(app(), JSON.stringify({ text: '' }));
    expect(empty.status).toBe(HTTP_STATUS.badRequest);
    const body = (await empty.json()) as { error: { message: string } };
    expect(body.error.message).toMatch(/^Invalid text/);
    const wrongType = await post(
      app(),
      JSON.stringify({
        text: 'x',
        attachments: [{ kind: 'image', mimeType: 'image/gif', data: 'AAAA' }],
      }),
    );
    expect(wrongType.status).toBe(HTTP_STATUS.badRequest);
    expect((await post(app(), '[]')).status).toBe(HTTP_STATUS.badRequest);
  });

  it('refuses cross-site and unparseable origins with 403, and allows listed partners', async () => {
    expect((await post(app(), valid, { origin: 'https://evil.test' })).status).toBe(
      HTTP_STATUS.forbidden,
    );
    expect((await post(app(), valid, { origin: 'not a url' })).status).toBe(HTTP_STATUS.forbidden);
    expect((await post(app(), valid, { 'sec-fetch-site': 'cross-site' })).status).toBe(
      HTTP_STATUS.forbidden,
    );
    expect((await post(app(), valid, { origin: 'https://partner.test' })).status).toBe(
      HTTP_STATUS.ok,
    );
    // Behind Cloud Run the app sees http:// while the browser's own page is https://.
    expect((await post(app(), valid, { origin: 'https://localhost' })).status).toBe(HTTP_STATUS.ok);
    const noOrigin = await app().request('/api/bridge', {
      method: 'POST',
      body: valid,
      headers: { 'content-type': 'application/json' },
    });
    expect(noOrigin.status).toBe(HTTP_STATUS.ok);
  });

  it('refuses bodies over the limit with 413', async () => {
    const huge = JSON.stringify({ text: 'x'.repeat(BODY_LIMIT.maxBytes + 1) });
    expect((await post(app(), huge)).status).toBe(HTTP_STATUS.payloadTooLarge);
  });

  it('rate-limits each client by the trusted proxy hop', async () => {
    const a = app();
    const from = (ip: string) => post(a, valid, { 'x-forwarded-for': `1.1.1.1, ${ip}` });
    for (let i = 0; i < RATE_LIMIT.maxRequests; i += 1)
      expect((await from('9.9.9.9')).status).toBe(HTTP_STATUS.ok);
    expect((await from('9.9.9.9')).status).toBe(HTTP_STATUS.tooManyRequests);
    expect((await from('8.8.8.8')).status).toBe(HTTP_STATUS.ok);
  });

  it('logs unexpected errors and answers a generic 500', async () => {
    const error = vi.fn();
    const res = await post(
      app({
        bridge: () => Promise.reject(new Error('secret detail')),
        logger: { ...silentLogger, error },
      }),
      valid,
    );
    expect(res.status).toBe(HTTP_STATUS.internal);
    expect(JSON.stringify(await res.json())).not.toContain('secret');
    expect(error).toHaveBeenCalledWith('unhandled error', {
      path: '/api/bridge',
      error: 'Error: secret detail',
    });
  });

  it('serves health, stats and a JSON 404 for unknown API routes', async () => {
    const a = app({ aiStatus: 'live' });
    expect(await (await a.request('/api/health')).json()).toEqual({ status: 'ok', ai: 'live' });
    const stats = await a.request('/api/stats');
    expect(stats.headers.get('cache-control')).toBe('public, max-age=60');
    expect(await stats.json()).toMatchObject({ total: 0 });
    const missing = await a.request('/api/nope');
    expect(missing.status).toBe(HTTP_STATUS.notFound);
    expect(await missing.json()).toEqual({
      error: { code: 'not_found', message: 'No such endpoint.' },
    });
  });

  it('serves the built client with immutable caching for hashed assets', async () => {
    const a = app({ clientRoot: './tests/server/fixtures/client' });
    const asset = await a.request('/assets/app-abc123.js');
    expect(asset.status).toBe(HTTP_STATUS.ok);
    expect(asset.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    const deep = await a.request('/app');
    expect(await deep.text()).toContain('<title>IntentBridge test</title>');
    expect((await a.request('/api/nope')).status).toBe(HTTP_STATUS.notFound);
  });
});
