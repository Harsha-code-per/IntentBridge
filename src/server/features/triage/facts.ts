/**
 * Turns an extracted Situation into engine Facts. Risk factors are stated or DERIVED: a medicine
 * list implies conditions (drug-classes.ts) and an age implies child/elderly, so a messy
 * prescription changes the plan even when nobody wrote the condition down.
 */
import type { RiskFactorId, Situation } from '../../../shared/schemas/situation';
import { TRIAGE } from '../../config/triage';
import { risksForDrug } from './drug-classes';
import type { Facts } from './types';

function ageRisks(ageYears: number | null): RiskFactorId[] {
  if (ageYears === null) return [];
  if (ageYears <= TRIAGE.childMaxAge) return ['child'];
  return ageYears >= TRIAGE.elderMinAge ? ['elderly'] : [];
}

/** Builds the fact sets the protocols and rules test against. */
export function factsFrom(situation: Situation): Facts {
  const risks = new Set<RiskFactorId>([
    ...situation.riskFactors.map((r) => r.id),
    ...situation.medications.flatMap((m) => risksForDrug(m.name)),
    ...ageRisks(situation.ageYears),
  ]);
  if (situation.allergies.some((a) => a.name.toLowerCase().includes('aspirin'))) {
    risks.add('aspirin_allergy');
  }
  return { observations: new Set(situation.observations.map((o) => o.id)), risks };
}
