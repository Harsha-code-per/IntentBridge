/**
 * Evidence check: every item the model extracts must quote words that really appear in the input
 * (the user's text or the transcript of their photo or voice note). Items whose quote is not found
 * are dropped, so the model cannot add a symptom nobody reported.
 */
import type { Situation } from '../../../shared/schemas/situation';

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Keeps only items whose evidence appears in `userText` or the situation's transcript. */
export function keepEvidenced(situation: Situation, userText: string): Situation {
  const haystack = normalize(`${userText}\n${situation.transcript}`);
  const found = <T extends { evidence: string }>(items: readonly T[]): T[] =>
    items.filter((item) => haystack.includes(normalize(item.evidence)));
  return {
    ...situation,
    observations: found(situation.observations),
    riskFactors: found(situation.riskFactors),
    medications: found(situation.medications),
    allergies: found(situation.allergies),
    conditions: found(situation.conditions),
    claims: found(situation.claims),
  };
}
