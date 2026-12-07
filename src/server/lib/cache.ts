/**
 * A small least-recently-used cache with per-entry expiry. Used by the caching decorators so an
 * identical request never costs a second Gemini call or a second outbound API call
 * (EFFICIENCY.md, "Call once per unique request").
 */

interface Entry<V> {
  value: V;
  expiresAt: number;
}

/** Bounded LRU map; `now` is injectable so expiry is testable without timers. */
export class LruCache<V> {
  private readonly entries = new Map<string, Entry<V>>();

  constructor(
    private readonly options: { maxEntries: number; ttlMs: number },
    private readonly now: () => number = Date.now,
  ) {}

  /** Returns a live value and marks it most recently used; drops it if expired. */
  get(key: string): V | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    this.entries.delete(key);
    if (entry.expiresAt <= this.now()) return undefined;
    this.entries.set(key, entry);
    return entry.value;
  }

  /** Stores a value, evicting the least recently used entry when full. */
  set(key: string, value: V): void {
    this.entries.delete(key);
    this.entries.set(key, { value, expiresAt: this.now() + this.options.ttlMs });
    if (this.entries.size > this.options.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
  }

  /** Number of stored entries, expired ones included until touched. */
  get size(): number {
    return this.entries.size;
  }
}
