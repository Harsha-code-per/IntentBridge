/**
 * Clinical flags for the receiving doctor, derived from the patient's history and what happened.
 * Each rule is data: when it applies, and the one line it adds to the handoff card.
 */
import type { ObservationId, RiskFactorId } from '../../../shared/schemas/situation';
import type { Facts } from '../triage/types';

/** One handoff warning rule. */
export interface WarningRule {
  applies(facts: Facts): boolean;
  text: string;
}

function has(facts: Facts, ...ids: (ObservationId | RiskFactorId)[]): boolean {
  const known: readonly ReadonlySet<string>[] = [facts.observations, facts.risks];
  return ids.some((id) => known.some((set) => set.has(id)));
}

/** All warning rules, in display order. */
export const WARNING_RULES: readonly WarningRule[] = [
  {
    applies: (f) => has(f, 'blood_thinner'),
    text: 'On an anticoagulant or antiplatelet: higher bleeding risk.',
  },
  {
    applies: (f) => has(f, 'blood_thinner') && has(f, 'head_injury', 'vehicle_collision'),
    text: 'Head or road injury while on a blood thinner: low threshold for a CT scan.',
  },
  {
    applies: (f) => has(f, 'diabetic') && has(f, 'unresponsive', 'seizure'),
    text: 'Diabetic with altered consciousness: check blood glucose.',
  },
  {
    applies: (f) => has(f, 'diabetic') && has(f, 'face_droop', 'arm_weakness', 'speech_difficulty'),
    text: 'Diabetic with stroke-like signs: check glucose, low sugar can mimic a stroke.',
  },
  {
    applies: (f) => has(f, 'aspirin_allergy'),
    text: 'Reported aspirin allergy: aspirin was not advised.',
  },
  { applies: (f) => has(f, 'pregnant'), text: 'Patient is pregnant.' },
  { applies: (f) => has(f, 'asthma') && has(f, 'breathing_difficulty'), text: 'Known asthma.' },
  {
    applies: (f) => has(f, 'heart_disease') && has(f, 'chest_pain'),
    text: 'Known heart disease with chest pain.',
  },
];

/** The warning lines that apply to `facts`. */
export function warningsFor(facts: Facts): string[] {
  return WARNING_RULES.filter((rule) => rule.applies(facts)).map((rule) => rule.text);
}
