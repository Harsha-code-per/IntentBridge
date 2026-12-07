/**
 * "What we understood": the user's own text with every quoted sign marked in ballpoint, plus the
 * list of signs. Proof that nothing in the plan was invented.
 */
import type { ReactElement } from 'react';
import type { BridgeResponse } from '../../../shared/schemas/plan';
import { useLanguage } from '../../hooks/language';
import { markQuotes } from '../../lib/mark-quotes';

export function EvidenceView({
  evidence,
  text,
}: Readonly<{
  evidence: BridgeResponse['evidence'];
  text: string;
}>): ReactElement | null {
  const { t } = useLanguage();
  if (evidence.length === 0) return null;
  const parts = markQuotes(
    text,
    evidence.map((e) => e.quote),
  );
  return (
    <section className="evidence" aria-labelledby="evidence-title">
      <h3 id="evidence-title">{t('evidenceTitle')}</h3>
      <p className="hint">{t('evidenceHint')}</p>
      {text !== '' && (
        <blockquote className="evidence-text">
          {parts.map((part) =>
            part.marked ? (
              <mark key={part.start}>{part.text}</mark>
            ) : (
              <span key={part.start}>{part.text}</span>
            ),
          )}
        </blockquote>
      )}
      <ul className="evidence-list">
        {evidence.map((item) => (
          <li key={`${item.label}-${item.quote}`}>
            <span className="evidence-label">{item.label}</span> <q>{item.quote}</q>
          </li>
        ))}
      </ul>
    </section>
  );
}
