/**
 * The rules headline: severity prefix plus the most urgent protocol, in the user's language.
 * Used as is when the AI is off, and as the baseline the AI headline must not soften.
 */
import type { Language } from '../../../shared/schemas/context';
import type { Severity } from '../../../shared/schemas/plan';

const PREFIX: Readonly<Record<'en' | 'hi', Readonly<Record<Severity, string>>>> = {
  en: { critical: 'Act now:', urgent: 'Act soon:', advice: 'Keep watch:' },
  hi: { critical: 'अभी करें:', urgent: 'जल्दी करें:', advice: 'ध्यान रखें:' },
};

/** "Act now: Stroke signs (F.A.S.T.)" in the user's language (Bengali falls back to English). */
export function rulesHeadline(severity: Severity, topTitle: string, language: Language): string {
  return `${PREFIX[language === 'hi' ? 'hi' : 'en'][severity]} ${topTitle}`;
}
