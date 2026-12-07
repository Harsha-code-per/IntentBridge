/**
 * Types for the triage engine. A Protocol is one strategy in the registry (registry.ts): it says
 * when it applies, how severe it is, which verified contacts to show, the time window that matters,
 * and its ordered steps. Adding a protocol means adding one file under strategies/.
 * Pattern: Strategy + Registry.
 */
import type { Language } from '../../../shared/schemas/context';
import type { ObservationId, RiskFactorId } from '../../../shared/schemas/situation';
import type { Severity, Step } from '../../../shared/schemas/plan';
import type { ContactId } from './contacts';
import type { SourceId } from './sources';

/** Text in English and Hindi. Bengali comes from the AI wording layer, falling back to English. */
export interface Localized {
  en: string;
  hi: string;
}

/** What the engine knows, as sets for O(1) checks. */
export interface Facts {
  observations: ReadonlySet<ObservationId>;
  risks: ReadonlySet<RiskFactorId>;
}

/** One step before localisation. `unless` drops it when any listed risk factor is present. */
export interface StepTemplate {
  id: string;
  kind: Step['kind'];
  text: Localized;
  why: Localized;
  source: SourceId;
  unless?: readonly RiskFactorId[];
  /** Keeps the step only when at least one listed risk factor is present. */
  onlyIf?: readonly RiskFactorId[];
}

/** One emergency protocol. */
export interface Protocol {
  id: string;
  title: Localized;
  /** Lower runs first when several protocols match. */
  priority: number;
  matches(facts: Facts): boolean;
  severity: Severity;
  contacts: readonly ContactId[];
  steps: readonly StepTemplate[];
  /** The time window that changes the outcome (golden hour, cooling time). */
  window?: { minutes: number; label: Localized };
  /** Shows the CPR coach. */
  cpr?: boolean;
}

/** Picks the text for `language`; Bengali uses English until the AI rewrites it. */
export function localize(text: Localized, language: Language): string {
  return language === 'hi' ? text.hi : text.en;
}
