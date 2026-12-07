import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { withCache } from '../../../../src/server/services/ai/cached-model';
import { LruCache } from '../../../../src/server/lib/cache';

const schema = z.object({ n: z.number() });

describe('withCache', () => {
  it('answers a repeated task from the cache and does not cache failures', async () => {
    const generate = vi.fn().mockRejectedValueOnce(new Error('busy')).mockResolvedValue({ n: 1 });
    const cached = withCache(
      { name: 'inner', generate },
      new LruCache({ maxEntries: 5, ttlMs: 1000 }),
    );
    const task = { task: 't', system: 's', parts: [{ text: 'same' }], schema };
    await expect(cached.generate(task)).rejects.toThrow('busy');
    await expect(cached.generate(task)).resolves.toEqual({ n: 1 });
    await expect(cached.generate(task)).resolves.toEqual({ n: 1 });
    expect(generate).toHaveBeenCalledTimes(2);
    expect(cached.name).toBe('cached-inner');
  });
});
