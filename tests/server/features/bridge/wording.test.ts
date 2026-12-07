import { describe, expect, it, vi } from 'vitest';
import {
  createWording,
  passesGuards,
  type Wording,
} from '../../../../src/server/features/bridge/wording';
import { rulesHeadline } from '../../../../src/server/features/bridge/headline';
import type { Step } from '../../../../src/shared/schemas/plan';
import { context } from '../../helpers';

const source = { name: 's', url: 'https://example.org/' };
const steps: Step[] = [
  { id: 'a', kind: 'call', text: 'Call 108.', why: 'Fast help.', source },
  { id: 'b', kind: 'do', text: 'Cool for 20 minutes.', why: 'Stops damage.', source },
];
const good: Wording = {
  headline: 'Cool the burn now',
  severity: 'urgent',
  steps: [
    { id: 'a', text: '108 पर कॉल करें।', why: 'जल्दी मदद।' },
    { id: 'b', text: '20 मिनट ठंडा करें।', why: 'नुकसान रुकता है।' },
  ],
};

describe('wording guards', () => {
  it('accepts a faithful rewrite and an escalation', () => {
    expect(passesGuards(good, steps, 'urgent')).toBe(true);
    expect(passesGuards({ ...good, severity: 'critical' }, steps, 'urgent')).toBe(true);
  });

  it('rejects a lower severity, changed ids, dropped steps and new numbers', () => {
    expect(passesGuards({ ...good, severity: 'advice' }, steps, 'urgent')).toBe(false);
    expect(passesGuards({ ...good, steps: [...good.steps].reverse() }, steps, 'urgent')).toBe(
      false,
    );
    expect(passesGuards({ ...good, steps: good.steps.slice(0, 1) }, steps, 'urgent')).toBe(false);
    expect(
      passesGuards(
        { ...good, steps: [good.steps[0]!, { id: 'b', text: 'Cool for 5 minutes.', why: 'x' }] },
        steps,
        'urgent',
      ),
    ).toBe(false);
  });

  it('returns the rewrite only when it passes', async () => {
    const generate = vi
      .fn()
      .mockResolvedValueOnce(good)
      .mockResolvedValueOnce({ ...good, severity: 'advice' });
    const reword = createWording({ name: 'm', generate });
    const plan = { severity: 'urgent' as const, steps };
    await expect(reword(plan, 'burn', context({ language: 'hi' }))).resolves.toEqual(good);
    await expect(reword(plan, 'burn', context())).resolves.toBeUndefined();
    expect(JSON.stringify(generate.mock.calls[0])).toContain('Hindi');
  });
});

describe('rulesHeadline', () => {
  it('prefixes by severity in English or Hindi', () => {
    expect(rulesHeadline('critical', 'Burn', 'en')).toBe('Act now: Burn');
    expect(rulesHeadline('advice', 'जलना', 'hi')).toBe('ध्यान रखें: जलना');
    expect(rulesHeadline('urgent', 'Burn', 'bn')).toBe('Act soon: Burn');
  });
});
