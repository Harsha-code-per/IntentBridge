import { describe, expect, it } from 'vitest';
import { keepEvidenced } from '../../../../src/server/features/intake/evidence';
import { situation } from '../../helpers';

describe('keepEvidenced', () => {
  it('drops items whose quote is not in the input, ignoring case and spacing', () => {
    const s = keepEvidenced(
      situation({
        observations: [
          { id: 'chest_pain', evidence: 'Chest   pain' },
          { id: 'seizure', evidence: 'having fits' },
        ],
        medications: [{ name: 'Warfarin', evidence: 'warfarin 5mg' }],
      }),
      'He has chest pain.',
    );
    expect(s.observations.map((o) => o.id)).toEqual(['chest_pain']);
    expect(s.medications).toEqual([]);
  });

  it('accepts quotes from the transcript of a photo or voice note', () => {
    const s = keepEvidenced(
      situation({
        transcript: 'Tab. Clopilet 75 OD',
        medications: [{ name: 'Clopidogrel', evidence: 'Clopilet 75' }],
      }),
      '',
    );
    expect(s.medications).toHaveLength(1);
  });
});
