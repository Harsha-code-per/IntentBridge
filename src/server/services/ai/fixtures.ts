/**
 * Recorded intake answers for the four on-screen examples (shared/config/examples.ts), replayed by
 * fixture-model.ts when AI_MODE=fixture. They read like real Gemini output, so the e2e suite drives
 * the AI path (evidence check, merge, "AI" labels) without spending quota.
 */
import { EMPTY_SITUATION } from '../../../shared/schemas/situation';
import type { Fixture } from './fixture-model';

/** The fixture set wired by main.ts in fixture mode. */
export const INTAKE_FIXTURES: readonly Fixture[] = [
  {
    task: 'intake',
    match: /can’t lift his right arm/,
    answer: {
      ...EMPTY_SITUATION,
      observations: [
        { id: 'arm_weakness', evidence: 'can’t lift his right arm' },
        { id: 'speech_difficulty', evidence: 'his speech is slurred' },
      ],
      riskFactors: [{ id: 'elderly', evidence: 'Papa is 68' }],
      medications: [
        { name: 'Ecosprin 75 (aspirin)', evidence: 'Ecosprin 75' },
        { name: 'Metformin', evidence: 'metformin' },
      ],
      ageYears: 68,
      summary: '68-year-old man with sudden right arm weakness and slurred speech.',
    },
  },
  {
    task: 'intake',
    match: /bike accident/,
    answer: {
      ...EMPTY_SITUATION,
      observations: [
        { id: 'vehicle_collision', evidence: 'bike accident' },
        { id: 'unresponsive', evidence: 'behosh hai' },
        { id: 'heavy_bleeding', evidence: 'sir se bahut khoon beh raha hai' },
        { id: 'head_injury', evidence: 'sir se bahut khoon' },
      ],
      summary:
        'Unconscious motorcyclist after a highway crash, heavy bleeding from the head, helmet on.',
    },
  },
  {
    task: 'intake',
    match: /boiling water/,
    answer: {
      ...EMPTY_SITUATION,
      observations: [{ id: 'burn', evidence: 'spilled boiling water on her arm' }],
      riskFactors: [{ id: 'child', evidence: 'My daughter is 6' }],
      claims: [{ text: 'Put toothpaste on a burn', evidence: 'put toothpaste on the burn' }],
      ageYears: 6,
      summary: '6-year-old girl with a scald to the arm from boiling water.',
    },
  },
  {
    task: 'intake',
    match: /অজ্ঞান/,
    answer: {
      ...EMPTY_SITUATION,
      observations: [
        { id: 'unresponsive', evidence: 'অজ্ঞান' },
        { id: 'not_breathing', evidence: 'শ্বাস নিচ্ছে না' },
      ],
      riskFactors: [{ id: 'elderly', evidence: 'বয়স 70' }],
      ageYears: 70,
      summary: '70-year-old man collapsed, unresponsive and not breathing.',
    },
  },
];
