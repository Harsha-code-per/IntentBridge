import { describe, expect, it, vi } from 'vitest';
import { createBridge, type BridgeDeps } from '../../../../src/server/features/bridge/service';
import { createMemoryStats } from '../../../../src/server/features/stats/repositories/memory';
import { silentLogger } from '../../../../src/server/lib/logger';
import { bridgeResponseSchema } from '../../../../src/shared/schemas/plan';
import { context, situation } from '../../helpers';

const burn = situation({
  observations: [{ id: 'burn', evidence: 'boiling water' }],
  medications: [{ name: 'warfarin', evidence: 'warfarin' }],
  allergies: [{ name: 'penicillin', evidence: 'penicillin allergy' }],
  summary: 'Scald',
});

function deps(overrides: Partial<BridgeDeps> = {}): BridgeDeps {
  return {
    intake: () => Promise.resolve({ situation: burn, source: 'ai' }),
    signals: () => Promise.resolve([]),
    reword: undefined,
    stats: createMemoryStats(),
    logger: silentLogger,
    ...overrides,
  };
}
const request = (language: 'en' | 'hi' = 'en') => ({
  text: 'boiling water',
  attachments: [],
  context: context({ language }),
});

describe('bridge pipeline', () => {
  it('returns a schema-valid action card with engine wording when no AI is set', async () => {
    const stats = createMemoryStats();
    const card = await createBridge(deps({ stats }))(request());
    expect(bridgeResponseSchema.parse(card)).toEqual(card);
    expect(card.headline).toBe('Act soon: Burn');
    expect(card.sources).toEqual({ intake: 'ai', wording: 'rules' });
    expect(card.evidence.map((e) => e.label)).toEqual([
      'burn',
      'medicine: warfarin',
      'allergy: penicillin',
    ]);
    expect((await stats.today()).byProtocol).toEqual({ burns: 1 });
  });

  it('applies a guarded AI rewrite and lifts the score when the AI escalates', async () => {
    const reword = vi.fn().mockImplementation((plan: { steps: { id: string }[] }) =>
      Promise.resolve({
        headline: 'AI headline',
        severity: 'critical',
        steps: plan.steps.map((s) => ({ id: s.id, text: `AI ${s.id}`, why: 'AI why' })),
      }),
    );
    const card = await createBridge(deps({ reword }))(request());
    expect(card.headline).toBe('AI headline');
    expect(card.severity).toBe('critical');
    expect(card.score).toBeGreaterThanOrEqual(85);
    expect(card.steps[0]?.text).toBe('AI bu-cool');
    expect(card.sources.wording).toBe('ai');
  });

  it('keeps engine wording when the AI rewrite fails, and still answers when stats fail', async () => {
    const warn = vi.fn();
    const card = await createBridge(
      deps({
        reword: () => Promise.reject(new Error('timeout')),
        stats: { name: 'broken', record: () => Promise.reject(new Error('down')), today: vi.fn() },
        logger: { ...silentLogger, warn },
      }),
    )(request());
    expect(card.sources.wording).toBe('rules');
    await vi.waitFor(() => {
      expect(warn).toHaveBeenCalledWith('stats not recorded', { reason: 'Error: down' });
    });
  });

  it('writes the handoff in English even for a Hindi user', async () => {
    const card = await createBridge(deps())(request('hi'));
    expect(card.steps[0]?.text).toMatch(/पानी/);
    expect(card.handoff.recommendation).toMatch(/running water/);
    expect(card.handoff.warnings[0]).toMatch(/anticoagulant/);
  });
});
