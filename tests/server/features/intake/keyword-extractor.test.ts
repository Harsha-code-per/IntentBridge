import { describe, expect, it } from 'vitest';
import {
  extractByRules,
  keywordExtractor,
} from '../../../../src/server/features/intake/providers/keyword-extractor';

const obs = (text: string) => extractByRules(text).observations.map((o) => o.id);

describe('rules extractor', () => {
  it('reads English, Hindi, Hinglish and Bengali', () => {
    expect(obs('He collapsed and is not breathing')).toEqual(['unresponsive', 'not_breathing']);
    expect(obs('पापा बेहोश हैं')).toEqual(['unresponsive']);
    expect(obs('sir se bahut khoon beh raha hai, accident hua')).toEqual([
      'heavy_bleeding',
      'vehicle_collision',
    ]);
    expect(obs('বাবা অজ্ঞান, শ্বাস নিচ্ছে না')).toEqual(['unresponsive', 'not_breathing']);
  });

  it('quotes the exact words as evidence', () => {
    const [first] = extractByRules('Grandpa has CHEST PAIN since morning').observations;
    expect(first).toEqual({ id: 'chest_pain', evidence: 'CHEST PAIN' });
  });

  it('reads medicines, age and allergies, and never treats an allergy as a medicine', () => {
    const s = extractByRules(
      'Mother, 72 years, takes Glycomet and Ecosprin. She is allergic to aspirin.',
    );
    expect(s.ageYears).toBe(72);
    expect(s.medications.map((m) => m.name)).toEqual(['ecosprin', 'glycomet']);
    expect(s.allergies).toEqual([{ name: 'aspirin', evidence: 'allergic to aspirin' }]);
    expect(extractByRules('penicillin allergy').allergies[0]?.name).toBe('penicillin');
    expect(extractByRules('allergic to aspirin').medications).toEqual([]);
  });

  it('stays quiet on harmless text', () => {
    const s = extractByRules('What is a good breakfast for my family?');
    expect(s.observations).toEqual([]);
    expect(s.ageYears).toBeNull();
  });

  it('works through the port', async () => {
    const s = await keywordExtractor.extract({
      text: 'snake bite on the leg',
      attachments: [],
      context: { language: 'en', helper: 'self', setting: 'outdoors' },
    });
    expect(s.observations[0]?.id).toBe('snake_bite');
    expect(keywordExtractor.name).toBe('rules');
  });
});
