/**
 * Stable request fingerprints for cache keys: the same logical request always hashes the same,
 * whatever the key order of its JSON. Raw user text never becomes a key, only its digest.
 */
import { createHash } from 'node:crypto';

function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(record)
        .sort((a, b) => a.localeCompare(b, 'en'))
        .map((key) => [key, stable(record[key])]),
    );
  }
  return value;
}

/** SHA-256 hex digest of `value`, independent of object key order. */
export function fingerprint(value: unknown): string {
  return createHash('sha256')
    .update(JSON.stringify(stable(value)))
    .digest('hex');
}
