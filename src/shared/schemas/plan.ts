/**
 * The bridge response: a verified action card. Severity, steps, contacts and the time window come
 * from the deterministic engine; the AI may only rephrase steps or raise severity. `sources` says
 * which layer wrote which part, so the UI can show it honestly.
 */
import { z } from 'zod';
import { LANGUAGES } from './context';

/** Highest first. */
export const SEVERITIES = ['critical', 'urgent', 'advice'] as const;
/** One severity level. */
export type Severity = (typeof SEVERITIES)[number];

const source = z.object({ name: z.string(), url: z.url() });

/** One ordered action. */
export const stepSchema = z.object({
  id: z.string(),
  kind: z.enum(['call', 'do', 'avoid', 'watch']),
  text: z.string(),
  why: z.string(),
  source,
});

/** A verified phone number from the reviewed directory (never from the model). */
export const contactSchema = z.object({
  id: z.string(),
  name: z.string(),
  number: z.string(),
  purpose: z.string(),
});

/** Live context that changed or checks the plan (weather, forwarded claims). */
export const signalSchema = z.object({
  kind: z.enum(['weather', 'claim']),
  status: z.enum(['warning', 'false', 'ok', 'unverified']),
  title: z.string(),
  detail: z.string(),
  source,
});

/** The ER handoff card in SBAR order. */
export const handoffSchema = z.object({
  situation: z.string(),
  background: z.string(),
  assessment: z.string(),
  recommendation: z.string(),
  medications: z.array(z.string()),
  allergies: z.array(z.string()),
  warnings: z.array(z.string()),
});

/** POST /api/bridge success body. */
export const bridgeResponseSchema = z.object({
  language: z.enum(LANGUAGES),
  severity: z.enum(SEVERITIES),
  score: z.number().int().min(0).max(100),
  headline: z.string(),
  protocols: z.array(z.object({ id: z.string(), title: z.string() })),
  steps: z.array(stepSchema),
  contacts: z.array(contactSchema),
  window: z
    .object({
      label: z.string(),
      totalMinutes: z.number(),
      remainingMinutes: z.number().nullable(),
    })
    .nullable(),
  cpr: z.boolean(),
  handoff: handoffSchema,
  signals: z.array(signalSchema),
  evidence: z.array(z.object({ label: z.string(), quote: z.string() })),
  sources: z.object({ intake: z.enum(['ai', 'rules']), wording: z.enum(['ai', 'rules']) }),
});

/** One step. */
export type Step = z.infer<typeof stepSchema>;
/** One contact. */
export type Contact = z.infer<typeof contactSchema>;
/** One live signal. */
export type Signal = z.infer<typeof signalSchema>;
/** The SBAR handoff. */
export type Handoff = z.infer<typeof handoffSchema>;
/** The full bridge response. */
export type BridgeResponse = z.infer<typeof bridgeResponseSchema>;
/** The JSON error body every failure returns. */
export interface ApiError {
  error: { code: string; message: string };
}
