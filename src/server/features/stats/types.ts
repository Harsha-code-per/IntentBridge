/**
 * The stats port: anonymous daily counts of which protocols were used, shown on the landing page.
 * Never stores text, location or anything about a person. Implementations: repositories/memory.ts
 * and repositories/firestore.ts. Pattern: Repository.
 */

/** Today's anonymous counts. */
export interface DailyStats {
  day: string;
  total: number;
  byProtocol: Readonly<Record<string, number>>;
}

/** Where counts live. */
export interface StatsRepository {
  readonly name: string;
  record(protocolId: string): Promise<void>;
  today(): Promise<DailyStats>;
}

/** UTC day key, e.g. "2026-12-08". */
export function dayKey(now: Date): string {
  return now.toISOString().slice(0, 10);
}
