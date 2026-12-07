/**
 * Numbers the triage engine uses to rank and trim a plan. The scores feed the severity meter in
 * the UI; they order urgency, they are not a clinical probability.
 */
import type { Severity } from '../../shared/schemas/plan';

/** Plan shape limits and age bands. */
export const TRIAGE = {
  /** Steps quoted in the handoff's recommendation line. */
  handoffSteps: 3,
  maxSteps: 10,
  childMaxAge: 12,
  elderMinAge: 65,
} as const;

/** Starting score per severity. */
export const SEVERITY_BASE_SCORE: Readonly<Record<Severity, number>> = {
  critical: 85,
  urgent: 60,
  advice: 25,
};

/** Additions that push the score up, capped at `max`. */
export const SCORE_BONUS = {
  perVulnerability: 4,
  remote: 5,
  perExtraProtocol: 2,
  max: 100,
} as const;

/** Severity order, highest first, for "take the most severe" comparisons. */
export const SEVERITY_RANK: Readonly<Record<Severity, number>> = {
  critical: 0,
  urgent: 1,
  advice: 2,
};
