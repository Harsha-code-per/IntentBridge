import { describe, expect, it } from 'vitest';
import { buildHandoff } from '../../../../src/server/features/handoff/service';
import { warningsFor } from '../../../../src/server/features/handoff/warnings';
import { buildPlan } from '../../../../src/server/features/triage/engine';
import { factsFrom } from '../../../../src/server/features/triage/facts';
import { context, facts, situation } from '../../helpers';

describe('handoff card', () => {
  it('fills SBAR from verified facts', () => {
    const s = situation({
      observations: [{ id: 'face_droop', evidence: 'face drooping' }],
      conditions: [{ name: 'Hypertension', evidence: 'BP patient' }],
      medications: [{ name: 'Metformin', evidence: 'metformin' }],
      allergies: [{ name: 'sulfa', evidence: 'sulfa allergy' }],
      ageYears: 66,
      summary: 'Sudden face droop.',
    });
    const f = factsFrom(s);
    const handoff = buildHandoff({
      situation: s,
      facts: f,
      context: context({ onsetMinutesAgo: 30 }),
      planEn: buildPlan(f, context()),
    });
    expect(handoff.situation).toBe('Sudden face droop. Onset about 30 min ago.');
    expect(handoff.background).toBe(
      'Age 66. History: Hypertension. Risk factors: diabetic, elderly.',
    );
    expect(handoff.assessment).toBe(
      'Reported: face droop ("face drooping"). Triage: critical (89/100).',
    );
    expect(handoff.recommendation).toMatch(/^First aid advised: Call 108/);
    expect(handoff.medications).toEqual(['Metformin']);
    expect(handoff.allergies).toEqual(['sulfa']);
    expect(handoff.warnings).toEqual([
      'Diabetic with stroke-like signs: check glucose, low sugar can mimic a stroke.',
    ]);
  });

  it('says so when there is no history and no specific sign', () => {
    const f = factsFrom(situation());
    const handoff = buildHandoff({
      situation: situation(),
      facts: f,
      context: context(),
      planEn: buildPlan(f, context()),
    });
    expect(handoff.situation).toBe('Stay with them and watch.');
    expect(handoff.background).toBe('No history given.');
    expect(handoff.assessment).toMatch(/^No specific signs reported\./);
  });
});

describe('warningsFor', () => {
  it('flags the combinations a doctor needs to know', () => {
    expect(warningsFor(facts(['head_injury'], ['blood_thinner']))).toHaveLength(2);
    expect(warningsFor(facts(['seizure'], ['diabetic']))).toEqual([
      'Diabetic with altered consciousness: check blood glucose.',
    ]);
    expect(
      warningsFor(facts(['breathing_difficulty'], ['asthma', 'pregnant', 'aspirin_allergy'])),
    ).toHaveLength(3);
    expect(warningsFor(facts(['chest_pain'], ['heart_disease']))).toEqual([
      'Known heart disease with chest pain.',
    ]);
    expect(warningsFor(facts(['burn']))).toEqual([]);
  });
});
