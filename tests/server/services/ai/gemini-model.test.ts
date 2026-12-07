import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  createGeminiModel,
  type GenerateContent,
} from '../../../../src/server/services/ai/gemini-model';
import { AI_LIMITS } from '../../../../src/server/config/limits';
import { AppError } from '../../../../src/server/lib/errors';
import { silentLogger } from '../../../../src/server/lib/logger';

const schema = z.object({ ok: z.boolean() });
const task = { task: 't', system: 's', parts: [{ text: 'hi' }], schema };
const answer = (text: string | undefined) =>
  Promise.resolve({ text }) as unknown as ReturnType<GenerateContent>;

function model(fake: (req: Parameters<GenerateContent>[0]) => ReturnType<GenerateContent>) {
  const generateContent = vi.fn(fake);
  return {
    generateContent,
    m: createGeminiModel({
      generateContent: generateContent,
      models: ['a', 'b'],
      logger: silentLogger,
    }),
  };
}

describe('gemini model adapter', () => {
  it('returns the first schema-valid answer with structured-output settings', async () => {
    const { generateContent, m } = model(() => answer('{"ok":true}'));
    await expect(m.generate(task)).resolves.toEqual({ ok: true });
    const request = generateContent.mock.calls[0]?.[0];
    expect(request).toMatchObject({ model: 'a', config: { responseMimeType: 'application/json' } });
    expect(request?.config?.httpOptions?.timeout).toBeGreaterThanOrEqual(AI_LIMITS.minSdkTimeoutMs);
    expect(request?.config).not.toHaveProperty('tools');
  });

  it('moves to the next model on invalid JSON or a schema mismatch, without retrying', async () => {
    const replies = ['not json', '{"ok":"yes"}'];
    const { generateContent, m } = model(() => answer(replies.shift() ?? '{"ok":false}'));
    await expect(m.generate(task)).rejects.toBeInstanceOf(AppError);
    expect(generateContent.mock.calls.map((c) => c[0].model)).toEqual(['a', 'b']);
  });

  it('retries a busy model once, then moves on', async () => {
    let calls = 0;
    const { generateContent, m } = model(() => {
      calls += 1;
      return calls <= 2 ? Promise.reject(new Error('503 UNAVAILABLE')) : answer('{"ok":true}');
    });
    await expect(m.generate(task)).resolves.toEqual({ ok: true });
    expect(generateContent.mock.calls.map((c) => c[0].model)).toEqual(['a', 'a', 'b']);
  });

  it('treats an empty answer as a failure', async () => {
    const { m } = model(() => answer(undefined));
    await expect(m.generate(task)).rejects.toMatchObject({ code: 'upstream_failed' });
  });
});
