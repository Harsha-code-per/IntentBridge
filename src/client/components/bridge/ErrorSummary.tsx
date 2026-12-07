/** GOV.UK-style error summary: focused on a failed submit, each message links to its field. */
import { useEffect, useRef, type ReactElement } from 'react';
import type { FieldErrors } from '../../hooks/useIntakeForm';
import { useLanguage } from '../../hooks/language';

const FIELD_IDS = { text: 'intake-text', onset: 'intake-onset' } as const;

export function ErrorSummary({
  errors,
  attempt,
}: Readonly<{ errors: FieldErrors; attempt: number }>): ReactElement | null {
  const { t } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors) as [
    keyof typeof FIELD_IDS,
    NonNullable<FieldErrors['text']>,
  ][];
  useEffect(() => {
    if (attempt > 0) box.current?.focus();
  }, [attempt]);
  if (entries.length === 0) return null;
  return (
    <div
      className="error-summary"
      ref={box}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-title"
    >
      <h2 id="error-title">{t('errorTitle')}</h2>
      <ul>
        {entries.map(([field, key]) => (
          <li key={field}>
            <a href={`#${FIELD_IDS[field]}`}>{t(key)}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
