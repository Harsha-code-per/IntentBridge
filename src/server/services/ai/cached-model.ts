/**
 * Caching decorator for any JsonModel: identical tasks (same prompt, parts and schema name) are
 * answered from an LRU cache, so a repeated request never spends free-tier quota twice.
 * Failures are not cached. Pattern: Decorator.
 */
import type { LruCache } from '../../lib/cache';
import { fingerprint } from '../../lib/hash';
import type { JsonModel } from './types';

/** Wraps `inner` with a cache of `cache` (inject one per process). */
export function withCache(inner: JsonModel, cache: LruCache<unknown>): JsonModel {
  return {
    name: `cached-${inner.name}`,
    async generate(task) {
      const key = fingerprint({ task: task.task, system: task.system, parts: task.parts });
      const hit = cache.get(key);
      if (hit !== undefined) return task.schema.parse(hit);
      const answer = await inner.generate(task);
      cache.set(key, answer);
      return answer;
    },
  };
}
