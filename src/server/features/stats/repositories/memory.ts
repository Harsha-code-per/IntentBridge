/** In-memory StatsRepository: the default, and the one tests use. Resets on restart. */
import { dayKey, type DailyStats, type StatsRepository } from '../types';

/** Creates an in-memory repository; `now` is injectable for tests. */
export function createMemoryStats(now: () => Date = () => new Date()): StatsRepository {
  const days = new Map<string, Map<string, number>>();
  const countsFor = (day: string): Map<string, number> => {
    const existing = days.get(day);
    if (existing) return existing;
    const created = new Map<string, number>();
    days.set(day, created);
    return created;
  };
  return {
    name: 'memory',
    record(protocolId) {
      const counts = countsFor(dayKey(now()));
      counts.set(protocolId, (counts.get(protocolId) ?? 0) + 1);
      return Promise.resolve();
    },
    today() {
      const day = dayKey(now());
      const byProtocol = Object.fromEntries(countsFor(day));
      const total = Object.values(byProtocol).reduce((sum, n) => sum + n, 0);
      return Promise.resolve<DailyStats>({ day, total, byProtocol });
    },
  };
}
