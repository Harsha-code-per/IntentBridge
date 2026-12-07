/**
 * A small least-recently-used cache with expiry, behind the caching decorators: an identical
 * request never costs a second Gemini call or a second outbound API call (EFFICIENCY.md).
 * A Map keeps insertion order, so re-inserting on every read keeps the stalest entry first.
 */

/** What the decorators need from a cache. */
export interface LruCache<V> {
  get: (key: string) => V | undefined;
  set: (key: string, value: V) => void;
  readonly size: number;
}

/** Deletes from the front (least recently used) until the store fits. */
function dropStalest(store: Map<string, unknown>, maxEntries: number): void {
  for (const stalest of store.keys()) {
    if (store.size <= maxEntries) return;
    store.delete(stalest);
  }
}

/** Creates a cache of at most `maxEntries`, each kept for `ttlMs`; `now` is injectable for tests. */
export function lruCache<V>(
  { maxEntries, ttlMs }: { maxEntries: number; ttlMs: number },
  now: () => number = Date.now,
): LruCache<V> {
  const store = new Map<string, { value: V; until: number }>();
  const remember = (key: string, item: { value: V; until: number }) => {
    store.delete(key);
    store.set(key, item);
  };
  return {
    get(key) {
      const item = store.get(key);
      if (item === undefined || item.until <= now()) {
        store.delete(key);
        return undefined;
      }
      remember(key, item);
      return item.value;
    },
    set(key, value) {
      remember(key, { value, until: now() + ttlMs });
      dropStalest(store, maxEntries);
    },
    get size() {
      return store.size;
    },
  };
}
