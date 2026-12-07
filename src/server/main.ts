/**
 * Composition root: the ONLY file that reads the environment and chooses implementations.
 * AI: live Gemini (cached) when a key is set, recorded fixtures in AI_MODE=fixture, otherwise off
 * (rules only). Stats: Firestore or memory. Claim checks: myth table, plus Fact Check Tools when a
 * key is set. Then it starts the server.
 */
import { Firestore } from '@google-cloud/firestore';
import { GoogleGenAI } from '@google/genai';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { loadEnv, type Env } from './config/env';
import { CACHE_LIMITS } from './config/limits';
import { LruCache } from './lib/cache';
import { createLogger, type Logger } from './lib/logger';
import { createBridge } from './features/bridge/service';
import { createWording } from './features/bridge/wording';
import type { AiStatus } from './features/health/routes';
import { createIntake } from './features/intake/service';
import { createGeminiExtractor } from './features/intake/providers/gemini-extractor';
import { keywordExtractor } from './features/intake/providers/keyword-extractor';
import { withWeatherCache } from './features/signals/providers/cached-weather';
import { composeCheckers } from './features/signals/providers/composite-checker';
import { createFactCheckApi } from './features/signals/providers/fact-check-api';
import { mythChecker } from './features/signals/providers/myth-checker';
import { createOpenMeteoWeather } from './features/signals/providers/open-meteo-weather';
import { createSignals, type GatherSignals } from './features/signals/service';
import { createFirestoreStats } from './features/stats/repositories/firestore';
import { createMemoryStats } from './features/stats/repositories/memory';
import { withCache } from './services/ai/cached-model';
import { createFixtureModel } from './services/ai/fixture-model';
import { INTAKE_FIXTURES } from './services/ai/fixtures';
import { createGeminiModel } from './services/ai/gemini-model';
import type { JsonModel } from './services/ai/types';

function chooseModel(env: Env, logger: Logger): { model: JsonModel | undefined; status: AiStatus } {
  if (env.aiMode === 'fixture')
    return { model: createFixtureModel(INTAKE_FIXTURES), status: 'fixture' };
  if (!env.geminiApiKey) return { model: undefined, status: 'off' };
  const client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  const live = createGeminiModel({
    generateContent: (request) => client.models.generateContent(request),
    models: env.modelChain,
    logger,
  });
  return {
    model: withCache(
      live,
      new LruCache({ maxEntries: CACHE_LIMITS.aiEntries, ttlMs: CACHE_LIMITS.aiTtlMs }),
    ),
    status: 'live',
  };
}

function chooseSignals(env: Env, logger: Logger): GatherSignals {
  const checkers = env.factCheckApiKey
    ? [mythChecker, createFactCheckApi(env.factCheckApiKey)]
    : [mythChecker];
  return createSignals({
    weather: withWeatherCache(
      createOpenMeteoWeather(),
      new LruCache({ maxEntries: CACHE_LIMITS.signalEntries, ttlMs: CACHE_LIMITS.signalTtlMs }),
    ),
    claims: composeCheckers(checkers, logger),
    logger,
  });
}

function start(): void {
  const env = loadEnv(process.env);
  const logger = createLogger(env.logLevel);
  const { model, status } = chooseModel(env, logger);
  const stats =
    env.statsBackend === 'firestore' ? createFirestoreStats(new Firestore()) : createMemoryStats();
  const bridge = createBridge({
    intake: createIntake({
      rules: keywordExtractor,
      ai: model && createGeminiExtractor(model),
      logger,
    }),
    signals: chooseSignals(env, logger),
    reword: model && createWording(model),
    stats,
    logger,
  });
  const app = createApp({
    bridge,
    stats,
    logger,
    aiStatus: status,
    allowedOrigins: env.allowedOrigins,
    clientRoot: './dist/client',
  });
  serve({ fetch: app.fetch, port: env.port }, (info) => {
    logger.info('IntentBridge listening', { port: info.port, ai: status, stats: stats.name });
  });
}

start();
