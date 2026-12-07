/**
 * Builds the ER handoff card in SBAR order (Situation, Background, Assessment, Recommendation).
 * It is always in English, the working language of Indian emergency departments, whatever language
 * the helper uses. Built only from verified facts and the engine plan, never from free AI text.
 */
import type { UserContext } from '../../../shared/schemas/context';
import type { Handoff } from '../../../shared/schemas/plan';
import type { Situation } from '../../../shared/schemas/situation';
import type { EnginePlan } from '../triage/engine';
import type { Facts } from '../triage/types';
import { warningsFor } from './warnings';
import { TRIAGE } from '../../config/triage';

function readable(id: string): string {
  return id.replaceAll('_', ' ');
}

function situationLine(situation: Situation, plan: EnginePlan, context: UserContext): string {
  const what = situation.summary || `${plan.protocols.map((p) => p.title).join('; ')}.`;
  const onset =
    context.onsetMinutesAgo === undefined
      ? ''
      : ` Onset about ${String(context.onsetMinutesAgo)} min ago.`;
  return `${what}${onset}`;
}

function backgroundLine(situation: Situation, facts: Facts): string {
  const parts = [
    situation.ageYears === null ? '' : `Age ${String(situation.ageYears)}.`,
    situation.conditions.length > 0
      ? `History: ${situation.conditions.map((c) => c.name).join(', ')}.`
      : '',
    facts.risks.size > 0 ? `Risk factors: ${[...facts.risks].map(readable).join(', ')}.` : '',
  ];
  return parts.filter(Boolean).join(' ') || 'No history given.';
}

/** Inputs: the verified situation and facts, the user's context and the ENGLISH engine plan. */
export interface HandoffInput {
  situation: Situation;
  facts: Facts;
  context: UserContext;
  planEn: EnginePlan;
}

function assessmentLine(situation: Situation, plan: EnginePlan): string {
  const seen = situation.observations.map((o) => `${readable(o.id)} ("${o.evidence}")`);
  const reported =
    seen.length > 0 ? 'Reported: ' + seen.join('; ') + '.' : 'No specific signs reported.';
  return `${reported} Triage: ${plan.severity} (${String(plan.score)}/100).`;
}

/** Builds the SBAR handoff card. */
export function buildHandoff({ situation, facts, context, planEn }: HandoffInput): Handoff {
  return {
    situation: situationLine(situation, planEn, context),
    background: backgroundLine(situation, facts),
    assessment: assessmentLine(situation, planEn),
    recommendation: `First aid advised: ${planEn.steps
      .slice(0, TRIAGE.handoffSteps)
      .map((s) => s.text)
      .join(' ')}`,
    medications: situation.medications.map((m) => m.name),
    allergies: situation.allergies.map((a) => a.name),
    warnings: warningsFor(facts),
  };
}
