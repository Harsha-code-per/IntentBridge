/**
 * Intake service: always runs the rules extractor, tries the AI extractor, and merges the two.
 * The merge is a UNION of observations and risks (safety first: a sign either layer saw counts),
 * with the AI's evidence, transcript, claims and summary preferred. If the AI fails, the rules
 * result stands and the response says so.
 */
import type { BridgeRequest } from '../../../shared/schemas/intake';
import type { Situation } from '../../../shared/schemas/situation';
import { describeError } from '../../lib/errors';
import type { Logger } from '../../lib/logger';
import type { IntakeResult, SituationExtractor } from './types';

function unionBy<T>(primary: readonly T[], secondary: readonly T[], key: (item: T) => string): T[] {
  const seen = new Set(primary.map(key));
  return [...primary, ...secondary.filter((item) => !seen.has(key(item)))];
}

/** Rules names the AI already covers ("ecosprin" inside "Ecosprin 75 (aspirin)") are the same item. */
function unionNamed<T extends { name: string }>(ai: readonly T[], rules: readonly T[]): T[] {
  const known = ai.map((item) => item.name.toLowerCase());
  return [
    ...ai,
    ...rules.filter((item) => !known.some((name) => name.includes(item.name.toLowerCase()))),
  ];
}

/** Merges an AI situation with a rules situation (AI first, rules fill gaps). */
export function mergeSituations(ai: Situation, rules: Situation): Situation {
  return {
    ...ai,
    observations: unionBy(ai.observations, rules.observations, (o) => o.id),
    riskFactors: unionBy(ai.riskFactors, rules.riskFactors, (r) => r.id),
    medications: unionNamed(ai.medications, rules.medications),
    allergies: unionNamed(ai.allergies, rules.allergies),
    ageYears: ai.ageYears ?? rules.ageYears,
  };
}

/** Dependencies: the rules extractor is required, the AI one optional (no key, no AI). */
export interface IntakeDeps {
  rules: SituationExtractor;
  ai: SituationExtractor | undefined;
  logger: Logger;
}

/** Creates the intake function used by the bridge feature. */
export function createIntake(deps: IntakeDeps): (request: BridgeRequest) => Promise<IntakeResult> {
  return async (request) => {
    const rules = await deps.rules.extract(request);
    if (!deps.ai) return { situation: rules, source: 'rules' };
    try {
      const ai = await deps.ai.extract(request);
      return { situation: mergeSituations(ai, rules), source: 'ai' };
    } catch (error) {
      deps.logger.warn('intake fell back to rules', { reason: describeError(error) });
      return { situation: rules, source: 'rules' };
    }
  };
}
