// Builders shared by the server tests: a situation with defaults, and a context with defaults.
import type { UserContext } from '../../src/shared/schemas/context';
import {
  EMPTY_SITUATION,
  type ObservationId,
  type RiskFactorId,
  type Situation,
} from '../../src/shared/schemas/situation';
import type { Facts } from '../../src/server/features/triage/types';

export function situation(overrides: Partial<Situation> = {}): Situation {
  return { ...EMPTY_SITUATION, ...overrides };
}

export function context(overrides: Partial<UserContext> = {}): UserContext {
  return { language: 'en', helper: 'bystander', setting: 'home', ...overrides };
}

export function facts(observations: ObservationId[], risks: RiskFactorId[] = []): Facts {
  return { observations: new Set(observations), risks: new Set(risks) };
}
