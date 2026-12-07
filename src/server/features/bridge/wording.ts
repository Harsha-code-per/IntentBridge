/**
 * Optional AI wording layer. Gemini rewrites the engine's steps in the user's language and in plain
 * words, but under hard guards: the same step ids in the same order, no new numbers (doses, phone
 * numbers, minutes), and severity may only go UP. Any breach discards the AI version and the engine
 * wording stands. The AI can make the plan clearer or more urgent, never less safe.
 */
import { z } from 'zod';
import type { UserContext } from '../../../shared/schemas/context';
import { SEVERITIES, type Severity, type Step } from '../../../shared/schemas/plan';
import { SEVERITY_RANK, TRIAGE } from '../../config/triage';
import type { JsonModel } from '../../services/ai/types';
import { UNTRUSTED_NOTICE, fence } from '../../services/ai/prompt';

const LANGUAGE_NAME = { en: 'English', hi: 'Hindi', bn: 'Bengali' } as const;
const DIGITS = /\d+/g;

/** What Gemini returns for a rewrite. */
export const wordingSchema = z.object({
  headline: z.string().trim().min(1).max(160),
  severity: z.enum(SEVERITIES),
  steps: z
    .array(
      z.object({
        id: z.string(),
        text: z.string().trim().min(1).max(320),
        why: z.string().trim().min(1).max(220),
      }),
    )
    .max(TRIAGE.maxSteps),
});

/** A rewrite that passed every guard. */
export type Wording = z.infer<typeof wordingSchema>;

const SYSTEM = [
  'You rewrite a first-aid plan for a frightened person in short, plain words a first-time phone user understands.',
  'Keep every step id, in the same order. Do not add, drop or merge steps. Do not add advice.',
  'Never change or add numbers: doses, phone numbers, minutes and counts must stay exactly as given.',
  'severity: copy the given severity, or raise it only if the situation clearly shows more danger. Never lower it.',
  'headline: one line naming the single most important action now.',
  'Write the headline and every text and why in the language named in the brief, in its own script.',
  UNTRUSTED_NOTICE,
].join('\n');

function numbersOf(text: string): string[] {
  return text.match(DIGITS) ?? [];
}

/** True when `wording` keeps ids, order and numbers, and does not lower `severity`. */
export function passesGuards(
  wording: Wording,
  steps: readonly Step[],
  severity: Severity,
): boolean {
  if (SEVERITY_RANK[wording.severity] > SEVERITY_RANK[severity]) return false;
  if (wording.steps.length !== steps.length) return false;
  return wording.steps.every((rewritten, i) => {
    const original = steps[i];
    if (original?.id !== rewritten.id) return false;
    const allowed = new Set(numbersOf(`${original.text} ${original.why}`));
    return numbersOf(`${rewritten.text} ${rewritten.why}`).every((n) => allowed.has(n));
  });
}

/** Rewrites a plan; resolves undefined when the rewrite fails a guard. */
export type Reword = (
  plan: { severity: Severity; steps: readonly Step[] },
  summary: string,
  context: UserContext,
) => Promise<Wording | undefined>;

/** Asks the model for a rewrite and returns it only if it passes the guards. */
export function createWording(model: JsonModel): Reword {
  return async (plan, summary, context) => {
    const brief = JSON.stringify({
      language: LANGUAGE_NAME[context.language],
      helper: context.helper,
      severity: plan.severity,
      steps: plan.steps.map(({ id, text, why }) => ({ id, text, why })),
    });
    const wording = await model.generate({
      task: 'wording',
      system: SYSTEM,
      parts: [{ text: `Plan: ${brief}\nSituation: ${fence(summary)}` }],
      schema: wordingSchema,
    });
    return passesGuards(wording, plan.steps, plan.severity) ? wording : undefined;
  };
}
