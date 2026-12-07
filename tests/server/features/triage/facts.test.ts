import { describe, expect, it } from 'vitest';
import { factsFrom } from '../../../../src/server/features/triage/facts';
import { risksForDrug } from '../../../../src/server/features/triage/drug-classes';
import { situation } from '../../helpers';

describe('factsFrom', () => {
  it('derives risks from medicines, age and allergies', () => {
    const f = factsFrom(
      situation({
        observations: [{ id: 'burn', evidence: 'burn' }],
        medications: [
          { name: 'Warf 5', evidence: 'Warf 5' },
          { name: 'Glycomet', evidence: 'Glycomet' },
        ],
        allergies: [{ name: 'Aspirin', evidence: 'aspirin' }],
        ageYears: 70,
      }),
    );
    expect([...f.risks].sort((a, b) => a.localeCompare(b))).toEqual([
      'aspirin_allergy',
      'blood_thinner',
      'diabetic',
      'elderly',
    ]);
    expect(f.observations.has('burn')).toBe(true);
  });

  it('marks children and leaves adults unmarked', () => {
    expect(factsFrom(situation({ ageYears: 4 })).risks.has('child')).toBe(true);
    expect(factsFrom(situation({ ageYears: 30 })).risks.size).toBe(0);
    expect(factsFrom(situation()).risks.size).toBe(0);
  });
});

describe('risksForDrug', () => {
  it('matches brand and generic names case-insensitively', () => {
    expect(risksForDrug('ECOSPRIN 75')).toEqual(['blood_thinner']);
    expect(risksForDrug('Asthalin inhaler')).toEqual(['asthma']);
    expect(risksForDrug('paracetamol')).toEqual([]);
  });
});
