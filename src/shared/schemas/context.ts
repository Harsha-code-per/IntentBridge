/**
 * Who is helping, where, in which language, and how long ago it started. The same message gives a
 * different plan for a bystander on a highway than for a family member at home in a village; the
 * engine reads these fields in features/triage/context-steps.ts.
 */
import { z } from 'zod';
import { INPUT_LIMITS } from '../config/input-limits';

/** Supported answer languages: English, Hindi, Bengali. */
export const LANGUAGES = ['en', 'hi', 'bn'] as const;
/** Who is using the app. */
export const HELPERS = ['bystander', 'family', 'self'] as const;
/** Where it is happening; `remote` means far from a hospital. */
export const SETTINGS = ['home', 'road', 'outdoors', 'remote'] as const;

/** One supported language code. */
export type Language = (typeof LANGUAGES)[number];

/** Validated user context sent with every request. */
export const contextSchema = z.object({
  language: z.enum(LANGUAGES).default('en'),
  helper: z.enum(HELPERS).default('bystander'),
  setting: z.enum(SETTINGS).default('home'),
  onsetMinutesAgo: z.number().int().min(0).max(INPUT_LIMITS.maxOnsetMinutes).optional(),
  location: z
    .object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) })
    .optional(),
});

/** User context after defaults are applied. */
export type UserContext = z.infer<typeof contextSchema>;
