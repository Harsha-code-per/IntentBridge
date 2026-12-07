/**
 * Recorded-answer adapter for the JsonModel port. Used by the e2e suite (AI_MODE=fixture) so
 * browser tests are deterministic and never spend quota. An answer is picked by task name and a
 * pattern over the request text; answers still pass through the schema like live ones.
 */
import { fail } from '../../lib/errors';
import type { AiPart, JsonModel } from './types';

/** One recorded answer. */
export interface Fixture {
  task: string;
  match: RegExp;
  answer: unknown;
}

function textOf(parts: readonly AiPart[]): string {
  return parts.map((part) => ('text' in part ? part.text : '')).join('\n');
}

/** Creates the fixture adapter; throws AppError(503) when no fixture matches, like a dead model. */
export function createFixtureModel(fixtures: readonly Fixture[]): JsonModel {
  return {
    name: 'fixture',
    generate(task) {
      const text = textOf(task.parts);
      const found = fixtures.find((f) => f.task === task.task && f.match.test(text));
      if (!found) return Promise.reject(fail.upstream('Fixture model'));
      return Promise.resolve(task.schema.parse(found.answer));
    },
  };
}
