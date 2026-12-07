import { describe, expect, it, vi } from 'vitest';
import { createMemoryStats } from '../../../../src/server/features/stats/repositories/memory';
import { createFirestoreStats } from '../../../../src/server/features/stats/repositories/firestore';
import { dayKey } from '../../../../src/server/features/stats/types';

describe('memory stats', () => {
  it('counts per protocol per UTC day', async () => {
    let now = new Date('2026-12-08T10:00:00Z');
    const stats = createMemoryStats(() => now);
    await stats.record('burns');
    await stats.record('burns');
    await stats.record('stroke');
    expect(await stats.today()).toEqual({
      day: '2026-12-08',
      total: 3,
      byProtocol: { burns: 2, stroke: 1 },
    });
    now = new Date('2026-12-09T00:00:01Z');
    expect((await stats.today()).total).toBe(0);
  });
});

describe('firestore stats', () => {
  it('increments one document per day and reads it back', async () => {
    const set = vi.fn().mockResolvedValue(undefined);
    const get = vi
      .fn()
      .mockResolvedValueOnce({ data: () => ({ total: 4, byProtocol: { flood: 4 } }) })
      .mockResolvedValueOnce({ data: () => undefined });
    const doc = vi.fn().mockReturnValue({ set, get });
    const db = { collection: vi.fn().mockReturnValue({ doc }) };
    const stats = createFirestoreStats(db, () => new Date('2026-12-08T05:00:00Z'));
    await stats.record('flood');
    expect(db.collection).toHaveBeenCalledWith('daily_stats');
    expect(doc).toHaveBeenCalledWith('2026-12-08');
    expect(set.mock.calls[0]?.[1]).toEqual({ merge: true });
    expect(await stats.today()).toEqual({ day: '2026-12-08', total: 4, byProtocol: { flood: 4 } });
    expect(await stats.today()).toEqual({ day: '2026-12-08', total: 0, byProtocol: {} });
  });
});

describe('dayKey', () => {
  it('is the UTC date', () => {
    expect(dayKey(new Date('2026-12-08T23:59:59Z'))).toBe('2026-12-08');
  });
});
