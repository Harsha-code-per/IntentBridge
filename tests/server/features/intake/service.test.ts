import { describe, expect, it, vi } from 'vitest';
import { createIntake, mergeSituations } from '../../../../src/server/features/intake/service';
import type { SituationExtractor } from '../../../../src/server/features/intake/types';
import { silentLogger } from '../../../../src/server/lib/logger';
import { context, situation } from '../../helpers';

const request = { text: 'x', attachments: [], context: context() };
const fixed = (name: string, s = situation()): SituationExtractor => ({
  name,
  extract: () => Promise.resolve(s),
});

describe('mergeSituations', () => {
  it('unions signs (safety first) and keeps the AI wording and summary', () => {
    const merged = mergeSituations(
      situation({
        observations: [{ id: 'burn', evidence: 'scald' }],
        medications: [{ name: 'Ecosprin 75 (aspirin)', evidence: 'Ecosprin 75' }],
        summary: 'AI',
        ageYears: null,
      }),
      situation({
        observations: [{ id: 'burn', evidence: 'burn' }],
        riskFactors: [{ id: 'child', evidence: 'kid' }],
        medications: [
          { name: 'ecosprin', evidence: 'Ecosprin' },
          { name: 'metformin', evidence: 'metformin' },
        ],
        ageYears: 6,
      }),
    );
    expect(merged.observations).toEqual([{ id: 'burn', evidence: 'scald' }]);
    expect(merged.riskFactors).toEqual([{ id: 'child', evidence: 'kid' }]);
    expect(merged.medications.map((m) => m.name)).toEqual(['Ecosprin 75 (aspirin)', 'metformin']);
    expect(merged.summary).toBe('AI');
    expect(merged.ageYears).toBe(6);
  });
});

describe('createIntake', () => {
  it('uses rules only when no AI is configured', async () => {
    const intake = createIntake({ rules: fixed('rules'), ai: undefined, logger: silentLogger });
    expect((await intake(request)).source).toBe('rules');
  });

  it('merges the AI answer when it succeeds', async () => {
    const intake = createIntake({
      rules: fixed('rules'),
      ai: fixed('ai', situation({ summary: 'from ai' })),
      logger: silentLogger,
    });
    expect(await intake(request)).toMatchObject({
      source: 'ai',
      situation: { summary: 'from ai' },
    });
  });

  it('falls back to rules and logs when the AI throws', async () => {
    const warn = vi.fn();
    const failing: SituationExtractor = {
      name: 'ai',
      extract: () => Promise.reject(new Error('quota')),
    };
    const intake = createIntake({
      rules: fixed('rules'),
      ai: failing,
      logger: { ...silentLogger, warn },
    });
    expect((await intake(request)).source).toBe('rules');
    expect(warn).toHaveBeenCalledWith('intake fell back to rules', { reason: 'Error: quota' });
  });
});
