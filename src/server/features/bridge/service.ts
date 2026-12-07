/**
 * The bridge pipeline, end to end:
 *   intake (AI + rules) → facts → engine plan → [live signals ‖ AI wording] → handoff → response.
 * Facts, severity, steps, contacts and the window come from the engine; the AI only extracts
 * (evidence-checked) and rephrases (guarded). The response says which layer wrote what.
 * Facade over the intake, triage, handoff, signals and stats features.
 */
import type { UserContext } from '../../../shared/schemas/context';
import type { BridgeRequest } from '../../../shared/schemas/intake';
import type { BridgeResponse } from '../../../shared/schemas/plan';
import type { Situation } from '../../../shared/schemas/situation';
import { SEVERITY_BASE_SCORE } from '../../config/triage';
import { describeError } from '../../lib/errors';
import type { Logger } from '../../lib/logger';
import { buildHandoff } from '../handoff/service';
import type { IntakeResult } from '../intake/types';
import type { GatherSignals } from '../signals/service';
import type { StatsRepository } from '../stats/types';
import { buildPlan, type EnginePlan } from '../triage/engine';
import { factsFrom } from '../triage/facts';
import type { Facts } from '../triage/types';
import { rulesHeadline } from './headline';
import type { Reword, Wording } from './wording';

/** Everything the pipeline needs, injected by the composition root. */
export interface BridgeDeps {
  intake: (request: BridgeRequest) => Promise<IntakeResult>;
  signals: GatherSignals;
  reword: Reword | undefined;
  stats: StatsRepository;
  logger: Logger;
}

/** Runs one bridge request. */
export type Bridge = (request: BridgeRequest) => Promise<BridgeResponse>;

function evidenceOf(situation: Situation): BridgeResponse['evidence'] {
  return [
    ...situation.observations.map((o) => ({ label: o.id.replaceAll('_', ' '), quote: o.evidence })),
    ...situation.medications.map((m) => ({ label: `medicine: ${m.name}`, quote: m.evidence })),
    ...situation.allergies.map((a) => ({ label: `allergy: ${a.name}`, quote: a.evidence })),
  ];
}

function applyWording(plan: EnginePlan, wording: Wording | undefined, headline: string) {
  if (!wording) return { headline, severity: plan.severity, steps: plan.steps };
  return {
    headline: wording.headline,
    severity: wording.severity,
    steps: plan.steps.map((step, i) => ({
      ...step,
      text: wording.steps[i]?.text ?? step.text,
      why: wording.steps[i]?.why ?? step.why,
    })),
  };
}

/** Wraps the optional AI rewrite so a failure means "use the engine wording", never an error. */
function safeRewordOf(deps: BridgeDeps): Reword {
  return async (plan, summary, context) => {
    if (!deps.reword) return undefined;
    return deps.reword(plan, summary, context).catch((error: unknown) => {
      deps.logger.warn('wording fell back to rules', { reason: describeError(error) });
      return undefined;
    });
  };
}

function recordUse(deps: BridgeDeps, protocolId: string): void {
  deps.stats.record(protocolId).catch((error: unknown) => {
    deps.logger.warn('stats not recorded', { reason: describeError(error) });
  });
}

/** The plan in the user's language, and in English for the doctor (the same plan when English). */
function plansFor(facts: Facts, context: UserContext): { plan: EnginePlan; planEn: EnginePlan } {
  const plan = buildPlan(facts, context);
  return {
    plan,
    planEn: context.language === 'en' ? plan : buildPlan(facts, { ...context, language: 'en' }),
  };
}

/** Creates the bridge function. */
export function createBridge(deps: BridgeDeps): Bridge {
  const safeReword = safeRewordOf(deps);
  return async (request) => {
    const { context } = request;
    const { situation, source } = await deps.intake(request);
    const facts = factsFrom(situation);
    const { plan, planEn } = plansFor(facts, context);
    const [signals, wording] = await Promise.all([
      deps.signals(situation, request.text, context),
      safeReword(plan, situation.summary || request.text, context),
    ]);
    recordUse(deps, plan.protocols[0]?.id ?? 'general');
    const worded = applyWording(
      plan,
      wording,
      rulesHeadline(plan.severity, plan.protocols[0]?.title ?? '', context.language),
    );
    return {
      ...plan,
      ...worded,
      score: Math.max(plan.score, SEVERITY_BASE_SCORE[worded.severity]),
      language: context.language,
      handoff: buildHandoff({ situation, facts, context, planEn }),
      signals,
      evidence: evidenceOf(situation),
      sources: { intake: source, wording: wording ? 'ai' : 'rules' },
    };
  };
}
