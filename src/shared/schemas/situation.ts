/**
 * What the intake layer extracts from messy input. The model reports OBSERVATIONS with the exact
 * words that support them; it never diagnoses or decides. The deterministic triage engine turns
 * observations into a plan. The same schema validates Gemini's output and generates the JSON
 * schema Gemini is asked to fill (services/ai/json-schema.ts).
 */
import { z } from 'zod';
import { INPUT_LIMITS } from '../config/input-limits';

/** Things a bystander can see or be told. The registry in features/triage reads these. */
export const OBSERVATIONS = [
  'unresponsive',
  'not_breathing',
  'chest_pain',
  'face_droop',
  'arm_weakness',
  'speech_difficulty',
  'heavy_bleeding',
  'choking',
  'breathing_difficulty',
  'burn',
  'poison_ingested',
  'vehicle_collision',
  'head_injury',
  'heat_exposure',
  'floodwater',
  'electric_shock',
  'snake_bite',
  'seizure',
] as const;

/** Background that changes what is safe to do. */
export const RISK_FACTORS = [
  'child',
  'elderly',
  'pregnant',
  'diabetic',
  'heart_disease',
  'blood_thinner',
  'asthma',
  'aspirin_allergy',
] as const;

/** One observation id. */
export type ObservationId = (typeof OBSERVATIONS)[number];
/** One risk factor id. */
export type RiskFactorId = (typeof RISK_FACTORS)[number];

const evidence = z.string().trim().min(1).max(INPUT_LIMITS.maxEvidenceChars);
const shortName = z.string().trim().min(1).max(80);

/** Extracted situation. Every item carries the words it came from. */
export const situationSchema = z.object({
  transcript: z.string().max(INPUT_LIMITS.maxTextChars),
  observations: z
    .array(z.object({ id: z.enum(OBSERVATIONS), evidence }))
    .max(INPUT_LIMITS.maxListItems),
  riskFactors: z
    .array(z.object({ id: z.enum(RISK_FACTORS), evidence }))
    .max(INPUT_LIMITS.maxListItems),
  medications: z.array(z.object({ name: shortName, evidence })).max(INPUT_LIMITS.maxListItems),
  allergies: z.array(z.object({ name: shortName, evidence })).max(INPUT_LIMITS.maxListItems),
  conditions: z.array(z.object({ name: shortName, evidence })).max(INPUT_LIMITS.maxListItems),
  claims: z.array(z.object({ text: z.string().trim().min(1).max(200), evidence })).max(3),
  ageYears: z.number().int().min(0).max(120).nullable(),
  summary: z.string().trim().max(240),
});

/** A validated situation. */
export type Situation = z.infer<typeof situationSchema>;

/** An empty situation, the starting point for every extractor. */
export const EMPTY_SITUATION: Situation = {
  transcript: '',
  observations: [],
  riskFactors: [],
  medications: [],
  allergies: [],
  conditions: [],
  claims: [],
  ageYears: null,
  summary: '',
};
