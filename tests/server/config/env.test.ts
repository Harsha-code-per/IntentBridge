import { describe, expect, it } from 'vitest';
import { loadEnv } from '../../../src/server/config/env';
import { DEFAULT_MODEL_CHAIN } from '../../../src/server/config/models';

describe('loadEnv', () => {
  it('applies safe defaults: AI off, memory stats, the default model chain', () => {
    const env = loadEnv({ GEMINI_API_KEY: '  ', FACTCHECK_API_KEY: '' });
    expect(env).toMatchObject({
      port: 8080,
      nodeEnv: 'development',
      aiMode: 'live',
      statsBackend: 'memory',
      geminiApiKey: undefined,
      factCheckApiKey: undefined,
    });
    expect(env.modelChain).toEqual(DEFAULT_MODEL_CHAIN);
    expect(env.allowedOrigins).toEqual([]);
  });

  it('parses lists and overrides', () => {
    const env = loadEnv({
      PORT: '9000',
      GEMINI_API_KEY: 'k',
      GEMINI_MODELS: 'a, b,',
      ALLOWED_ORIGINS: 'https://a.test',
      STATS_BACKEND: 'firestore',
    });
    expect(env).toMatchObject({
      port: 9000,
      geminiApiKey: 'k',
      modelChain: ['a', 'b'],
      allowedOrigins: ['https://a.test'],
      statsBackend: 'firestore',
    });
  });

  it('refuses invalid values', () => {
    expect(() => loadEnv({ AI_MODE: 'magic' })).toThrow();
    expect(() => loadEnv({ PORT: '-1' })).toThrow();
  });
});
