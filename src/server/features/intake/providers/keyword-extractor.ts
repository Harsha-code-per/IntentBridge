/**
 * Rules implementation of the intake port: pattern matching over the user's text with the
 * multilingual lexicon. Instant, free and always available; evidence is the exact matched words.
 */
import type { ObservationId, RiskFactorId, Situation } from '../../../../shared/schemas/situation';
import { EMPTY_SITUATION } from '../../../../shared/schemas/situation';
import { DRUG_CLASSES } from '../../triage/drug-classes';
import { AGE_PATTERN, ALLERGY_PATTERN, OBSERVATION_PATTERNS, RISK_PATTERNS } from '../lexicon';
import type { SituationExtractor } from '../types';

function matchAll<K extends string>(
  patterns: Readonly<Record<K, RegExp>>,
  text: string,
): { id: K; evidence: string }[] {
  return (Object.entries(patterns) as [K, RegExp][]).flatMap(([id, pattern]) => {
    const hit = pattern.exec(text);
    return hit ? [{ id, evidence: hit[0] }] : [];
  });
}

function medications(text: string, allergic: readonly string[]): Situation['medications'] {
  const lower = text.toLowerCase();
  const names = DRUG_CLASSES.flatMap((c) => c.names).filter(
    (name) => lower.includes(name) && !allergic.some((allergy) => allergy.includes(name)),
  );
  return [...new Set(names)].map((name) => {
    const at = lower.indexOf(name);
    return { name, evidence: text.slice(at, at + name.length) };
  });
}

function allergies(text: string): Situation['allergies'] {
  return [...text.matchAll(ALLERGY_PATTERN)].map((m) => ({
    name: (m[1] ?? m[2] ?? '').toLowerCase(),
    evidence: m[0],
  }));
}

/** Extracts observations, risks, medicines, allergies and age from text alone. */
export function extractByRules(text: string): Situation {
  const age = AGE_PATTERN.exec(text);
  const allergic = allergies(text);
  return {
    ...EMPTY_SITUATION,
    observations: matchAll<ObservationId>(OBSERVATION_PATTERNS, text),
    riskFactors: matchAll<RiskFactorId>(RISK_PATTERNS, text),
    medications: medications(
      text,
      allergic.map((a) => a.name),
    ),
    allergies: allergic,
    ageYears: age?.[1] === undefined ? null : Math.min(Number(age[1]), 120),
  };
}

/** The rules extractor as a port implementation. */
export const keywordExtractor: SituationExtractor = {
  name: 'rules',
  extract: (request) => Promise.resolve(extractByRules(request.text)),
};
