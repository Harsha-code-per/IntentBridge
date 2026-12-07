/**
 * The deterministic triage engine: pure, no I/O. Facts + context in, an ordered plan out:
 * severity, score, steps (protocol steps filtered by the patient's risks, plus context rules),
 * verified contacts, the time window and whether to show the CPR coach. Everything here is
 * covered by tests/server/features/triage/engine.test.ts.
 */
import type { UserContext } from '../../../shared/schemas/context';
import type { Contact, Severity, Step } from '../../../shared/schemas/plan';
import { SCORE_BONUS, SEVERITY_BASE_SCORE, SEVERITY_RANK, TRIAGE } from '../../config/triage';
import { CONTACTS } from './contacts';
import { CONTEXT_RULES } from './context-rules';
import { matchProtocols } from './registry';
import { SOURCES } from './sources';
import { localize, type Facts, type Protocol, type StepTemplate } from './types';

/** The engine's plan, before live signals and AI wording. */
export interface EnginePlan {
  severity: Severity;
  score: number;
  protocols: { id: string; title: string }[];
  steps: Step[];
  contacts: Contact[];
  window: { label: string; totalMinutes: number; remainingMinutes: number | null } | null;
  cpr: boolean;
}

const VULNERABLE = ['child', 'elderly', 'pregnant', 'heart_disease'] as const;

function keepStep(step: StepTemplate, facts: Facts): boolean {
  if (step.unless?.some((risk) => facts.risks.has(risk))) return false;
  return step.onlyIf === undefined || step.onlyIf.some((risk) => facts.risks.has(risk));
}

function severityOf(protocols: readonly Protocol[], facts: Facts): Severity {
  if (facts.observations.has('unresponsive')) return 'critical';
  const first = protocols.toSorted(
    (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity],
  )[0];
  return first?.severity ?? 'advice';
}

/** Inputs to the urgency score. */
export interface ScoreInput {
  severity: Severity;
  facts: Facts;
  context: UserContext;
  protocolCount: number;
}

/** Urgency score 0–100 for the meter; see config/triage.ts. */
export function scoreOf({ severity, facts, context, protocolCount }: ScoreInput): number {
  const vulnerable = VULNERABLE.filter((risk) => facts.risks.has(risk)).length;
  const bonus =
    vulnerable * SCORE_BONUS.perVulnerability +
    (context.setting === 'remote' ? SCORE_BONUS.remote : 0) +
    Math.max(0, protocolCount - 1) * SCORE_BONUS.perExtraProtocol;
  return Math.min(SCORE_BONUS.max, SEVERITY_BASE_SCORE[severity] + bonus);
}

function stepTemplates(
  protocols: readonly Protocol[],
  facts: Facts,
  context: UserContext,
): StepTemplate[] {
  const rules = CONTEXT_RULES.filter((rule) => rule.applies(facts, context));
  const ordered = [
    ...rules.filter((r) => r.first).map((r) => r.step),
    ...protocols.flatMap((p) => p.steps),
    ...rules.filter((r) => !r.first).map((r) => r.step),
  ];
  const seen = new Set<string>();
  let called = false;
  return ordered
    .filter((s) => {
      if (!keepStep(s, facts) || seen.has(s.id) || (s.kind === 'call' && called)) return false;
      seen.add(s.id);
      called ||= s.kind === 'call';
      return true;
    })
    .slice(0, TRIAGE.maxSteps);
}

function windowOf(protocols: readonly Protocol[], context: UserContext): EnginePlan['window'] {
  const timed = protocols.find((p) => p.window !== undefined)?.window;
  if (!timed) return null;
  const elapsed = context.onsetMinutesAgo;
  return {
    label: localize(timed.label, context.language),
    totalMinutes: timed.minutes,
    remainingMinutes: elapsed === undefined ? null : Math.max(0, timed.minutes - elapsed),
  };
}

/** Builds the plan for `facts` in `context`. Pure and deterministic. */
export function buildPlan(facts: Facts, context: UserContext): EnginePlan {
  const protocols = matchProtocols(facts);
  const severity = severityOf(protocols, facts);
  const contactIds = [...new Set(protocols.flatMap((p) => p.contacts))];
  return {
    severity,
    score: scoreOf({ severity, facts, context, protocolCount: protocols.length }),
    protocols: protocols.map((p) => ({ id: p.id, title: localize(p.title, context.language) })),
    steps: stepTemplates(protocols, facts, context).map((s) => ({
      id: s.id,
      kind: s.kind,
      text: localize(s.text, context.language),
      why: localize(s.why, context.language),
      source: SOURCES[s.source],
    })),
    contacts: contactIds.map((id) => CONTACTS[id]),
    window: windowOf(protocols, context),
    cpr: protocols.some((p) => p.cpr === true),
  };
}
