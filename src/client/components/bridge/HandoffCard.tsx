/** The back of the tag: an SBAR card in English for the receiving doctor, to copy, share or print. */
import { useState, type ReactElement } from 'react';
import type { BridgeResponse } from '../../../shared/schemas/plan';
import type { LabelKey } from '../../config/labels/en';
import { useLanguage } from '../../hooks/language';
import { handoffText, shareText, whatsappLink } from '../../lib/handoff-text';

const ROWS: readonly (readonly [
  LabelKey,
  'situation' | 'background' | 'assessment' | 'recommendation',
])[] = [
  ['handoffSituation', 'situation'],
  ['handoffBackground', 'background'],
  ['handoffAssessment', 'assessment'],
  ['handoffRecommendation', 'recommendation'],
];
const LISTS: readonly (readonly [LabelKey, 'medications' | 'allergies' | 'warnings'])[] = [
  ['handoffMedicines', 'medications'],
  ['handoffAllergies', 'allergies'],
  ['handoffWarnings', 'warnings'],
];

export function HandoffCard({ result }: Readonly<{ result: BridgeResponse }>): ReactElement {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const h = result.handoff;
  const copy = () => {
    void navigator.clipboard.writeText(handoffText(result, t)).then(() => {
      setCopied(true);
    });
  };
  return (
    <section className="handoff" aria-labelledby="handoff-title">
      <h3 id="handoff-title">{t('handoffTitle')}</h3>
      <dl lang="en">
        {ROWS.map(([label, key]) => (
          <div key={key}>
            <dt>{t(label)}</dt>
            <dd>{h[key]}</dd>
          </div>
        ))}
        {LISTS.map(([label, key]) => (
          <div
            key={key}
            className={key === 'warnings' && h.warnings.length > 0 ? 'is-warning' : undefined}
          >
            <dt>{t(label)}</dt>
            <dd>{h[key].length > 0 ? h[key].join(', ') : t('none')}</dd>
          </div>
        ))}
      </dl>
      <div className="handoff-actions">
        <button type="button" className="button button-quiet" onClick={copy}>
          {copied ? t('copied') : t('copy')}
        </button>
        <a
          className="button button-quiet"
          href={whatsappLink(shareText(result))}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('share')}
        </a>
        <button
          type="button"
          className="button button-quiet"
          onClick={() => {
            window.print();
          }}
        >
          {t('print')}
        </button>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {copied ? t('copied') : ''}
      </p>
    </section>
  );
}
