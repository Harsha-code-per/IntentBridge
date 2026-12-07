/**
 * Live Gemini adapter for the JsonModel port. Tries each model in the chain (fastest first), with
 * one retry when a model is busy, and returns the first answer that parses and passes the schema.
 * Timeout is AI_LIMITS.timeoutMs, never below the SDK's 10 s minimum (a lower value fails every
 * call). Pattern: Adapter + Chain of Responsibility over models.
 */
import { ThinkingLevel, type GoogleGenAI } from '@google/genai';
import type { z } from 'zod';
import { AI_LIMITS } from '../../config/limits';
import { describeError, fail } from '../../lib/errors';
import type { Logger } from '../../lib/logger';
import { toResponseSchema } from './json-schema';
import type { JsonModel, JsonTask } from './types';

/** The one SDK method this adapter uses, so tests can inject a fake. */
export type GenerateContent = GoogleGenAI['models']['generateContent'];

const BUSY = /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded)\b/i;

/** Dependencies for the live adapter. */
export interface GeminiDeps {
  generateContent: GenerateContent;
  models: readonly string[];
  logger: Logger;
}

function requestFor(model: string, task: JsonTask<z.ZodType>): Parameters<GenerateContent>[0] {
  return {
    model,
    contents: [{ role: 'user', parts: [...task.parts] }],
    config: {
      systemInstruction: task.system,
      responseMimeType: 'application/json',
      responseJsonSchema: toResponseSchema(task.schema),
      temperature: AI_LIMITS.temperature,
      maxOutputTokens: AI_LIMITS.maxOutputTokens,
      // Reading and rewording need no reasoning chain; thinking only adds seconds.
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      httpOptions: { timeout: Math.max(AI_LIMITS.timeoutMs, AI_LIMITS.minSdkTimeoutMs) },
    },
  };
}

async function attempt<S extends z.ZodType>(
  deps: GeminiDeps,
  model: string,
  task: JsonTask<S>,
): Promise<z.infer<S>> {
  const response = await deps.generateContent(requestFor(model, task));
  const parsed = task.schema.safeParse(JSON.parse(response.text ?? ''));
  if (!parsed.success)
    throw new Error(`schema mismatch: ${String(parsed.error.issues.length)} issue(s)`);
  return parsed.data;
}

async function tryModel<S extends z.ZodType>(
  deps: GeminiDeps,
  model: string,
  task: JsonTask<S>,
): Promise<z.infer<S> | undefined> {
  for (let round = 0; round <= AI_LIMITS.retriesPerModel; round += 1) {
    try {
      return await attempt(deps, model, task);
    } catch (error) {
      const reason = describeError(error);
      deps.logger.warn('gemini attempt failed', { task: task.task, model, round, reason });
      if (!BUSY.test(reason)) return undefined;
    }
  }
  return undefined;
}

/** Creates the live adapter. Throws an AppError(503) when every model fails. */
export function createGeminiModel(deps: GeminiDeps): JsonModel {
  return {
    name: 'gemini',
    async generate(task) {
      for (const model of deps.models) {
        const answer = await tryModel(deps, model, task);
        if (answer !== undefined) {
          deps.logger.info('gemini answered', { task: task.task, model });
          return answer;
        }
      }
      throw fail.upstream('Gemini');
    },
  };
}
