import { describe, expect, it } from 'vitest';
import { OBSERVATIONS } from '../../../../src/shared/schemas/situation';
import { buildPlan, scoreOf } from '../../../../src/server/features/triage/engine';
import { NOTHING_BY_MOUTH } from '../../../../src/server/features/triage/context-rules';
import { TRIAGE } from '../../../../src/server/config/triage';
import { context, facts } from '../../helpers';

const ids = (plan: ReturnType<typeof buildPlan>) => plan.steps.map((s) => s.id);

describe('buildPlan', () => {
  it('starts CPR for someone not breathing', () => {
    const plan = buildPlan(facts(['unresponsive', 'not_breathing']), context());
    expect(plan.severity).toBe('critical');
    expect(plan.cpr).toBe(true);
    expect(plan.protocols[0]?.id).toBe('cardiac-arrest');
    expect(ids(plan)[0]).toBe('ca-call');
  });

  it('falls back to the general protocol, as advice, when nothing specific matches', () => {
    const plan = buildPlan(facts([]), context());
    expect(plan.protocols.map((p) => p.id)).toEqual(['general']);
    expect(plan.severity).toBe('advice');
    expect(plan.window).toBeNull();
  });

  it('escalates any unresponsive person to critical', () => {
    expect(buildPlan(facts(['unresponsive', 'burn']), context()).severity).toBe('critical');
  });

  it('drops the aspirin step on aspirin allergy or a blood thinner, keeps it otherwise', () => {
    expect(ids(buildPlan(facts(['chest_pain']), context()))).toContain('cp-aspirin');
    expect(ids(buildPlan(facts(['chest_pain'], ['aspirin_allergy']), context()))).not.toContain(
      'cp-aspirin',
    );
    expect(ids(buildPlan(facts(['chest_pain'], ['blood_thinner']), context()))).not.toContain(
      'cp-aspirin',
    );
  });

  it('shows the inhaler step only for known asthma', () => {
    expect(ids(buildPlan(facts(['breathing_difficulty']), context()))).not.toContain('br-inhaler');
    expect(ids(buildPlan(facts(['breathing_difficulty'], ['asthma']), context()))).toContain(
      'br-inhaler',
    );
  });

  it('puts danger first: scene safety leads a road accident with other injuries', () => {
    const plan = buildPlan(
      facts(['vehicle_collision', 'unresponsive', 'heavy_bleeding']),
      context(),
    );
    expect(ids(plan).slice(0, 3)).toEqual(['ra-safe', 'ra-call', 'ra-neck']);
    expect(plan.protocols[0]?.id).toBe('road-accident');
  });

  it('keeps one call step and caps the plan length', () => {
    const plan = buildPlan(facts([...OBSERVATIONS]), context());
    expect(plan.steps.filter((s) => s.kind === 'call')).toHaveLength(1);
    expect(plan.steps.length).toBeLessThanOrEqual(TRIAGE.maxSteps);
    expect(new Set(ids(plan)).size).toBe(plan.steps.length);
  });

  it('never tells anyone to give food or drink when nothing may be given by mouth', () => {
    for (const sign of NOTHING_BY_MOUTH) {
      const plan = buildPlan(facts([sign], ['diabetic']), context());
      expect(ids(plan), sign).not.toContain('cx-sugar');
    }
    expect(ids(buildPlan(facts(['burn'], ['diabetic']), context()))).toContain('cx-sugar');
  });

  it('changes the plan with context: remote, road, alone, pregnant', () => {
    expect(ids(buildPlan(facts(['chest_pain']), context({ setting: 'remote' })))[0]).toBe(
      'cx-remote',
    );
    expect(ids(buildPlan(facts(['burn']), context({ setting: 'road' })))[0]).toBe('cx-road');
    expect(
      ids(buildPlan(facts(['vehicle_collision']), context({ setting: 'road' }))),
    ).not.toContain('cx-road');
    expect(ids(buildPlan(facts(['chest_pain']), context({ helper: 'self' })))).toContain(
      'cx-alone',
    );
    expect(ids(buildPlan(facts(['seizure'], ['pregnant']), context()))).toContain('cx-pregnant');
  });

  it('warns about blood thinners only for injuries', () => {
    expect(ids(buildPlan(facts(['head_injury'], ['blood_thinner']), context()))).toContain(
      'cx-thinner',
    );
    expect(ids(buildPlan(facts(['burn'], ['blood_thinner']), context()))).not.toContain(
      'cx-thinner',
    );
  });

  it('counts the time window down from the onset, never below zero', () => {
    expect(buildPlan(facts(['face_droop']), context({ onsetMinutesAgo: 40 })).window).toMatchObject(
      { totalMinutes: 270, remainingMinutes: 230 },
    );
    expect(
      buildPlan(facts(['burn']), context({ onsetMinutesAgo: 90 })).window?.remainingMinutes,
    ).toBe(0);
    expect(buildPlan(facts(['burn']), context()).window?.remainingMinutes).toBeNull();
  });

  it('speaks Hindi, and falls back to English for Bengali until the AI rewrites it', () => {
    expect(buildPlan(facts(['burn']), context({ language: 'hi' })).steps[0]?.text).toMatch(/पानी/);
    expect(buildPlan(facts(['burn']), context({ language: 'bn' })).steps[0]?.text).toMatch(/water/);
  });

  it('resolves contacts from the verified directory only', () => {
    const numbers = buildPlan(facts(['poison_ingested']), context()).contacts.map((c) => c.number);
    expect(numbers).toEqual(['1800116117', '108']);
  });
});

describe('scoreOf', () => {
  it('adds vulnerability, remoteness and extra protocols, capped at 100', () => {
    const base = scoreOf({
      severity: 'urgent',
      facts: facts([]),
      context: context(),
      protocolCount: 1,
    });
    const more = scoreOf({
      severity: 'urgent',
      facts: facts([], ['child', 'pregnant']),
      context: context({ setting: 'remote' }),
      protocolCount: 3,
    });
    expect(more).toBeGreaterThan(base);
    expect(
      scoreOf({
        severity: 'critical',
        facts: facts([], ['child', 'elderly', 'pregnant', 'heart_disease']),
        context: context({ setting: 'remote' }),
        protocolCount: 9,
      }),
    ).toBe(100);
  });
});
