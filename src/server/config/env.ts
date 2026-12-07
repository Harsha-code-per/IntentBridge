/**
 * Reads and validates the process environment once, at startup. Only the composition root
 * (main.ts) calls `loadEnv`; every other module receives typed settings, never `process.env`.
 */
import { z } from 'zod';
import { DEFAULT_MODEL_CHAIN } from './models';

const DEFAULT_PORT = 8080;

const csv = z
  .string()
  .optional()
  .transform((value) =>
    (value ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  );

const optionalSecret = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  GEMINI_API_KEY: optionalSecret,
  GEMINI_MODELS: csv,
  AI_MODE: z.enum(['live', 'fixture']).default('live'),
  FACTCHECK_API_KEY: optionalSecret,
  STATS_BACKEND: z.enum(['memory', 'firestore']).default('memory'),
  ALLOWED_ORIGINS: csv,
});

/** Validated runtime settings. */
export interface Env {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  geminiApiKey: string | undefined;
  modelChain: readonly string[];
  aiMode: 'live' | 'fixture';
  factCheckApiKey: string | undefined;
  statsBackend: 'memory' | 'firestore';
  allowedOrigins: readonly string[];
}

/** Parses `source` (normally `process.env`); throws with every invalid field listed. */
export function loadEnv(source: Record<string, string | undefined>): Env {
  const raw = envSchema.parse(source);
  return {
    port: raw.PORT,
    nodeEnv: raw.NODE_ENV,
    logLevel: raw.LOG_LEVEL,
    geminiApiKey: raw.GEMINI_API_KEY,
    modelChain: raw.GEMINI_MODELS.length > 0 ? raw.GEMINI_MODELS : DEFAULT_MODEL_CHAIN,
    aiMode: raw.AI_MODE,
    factCheckApiKey: raw.FACTCHECK_API_KEY,
    statsBackend: raw.STATS_BACKEND,
    allowedOrigins: raw.ALLOWED_ORIGINS,
  };
}
