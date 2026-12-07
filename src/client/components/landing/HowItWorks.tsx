/** The three layers in the order they run: listen (Gemini), check (rules engine), act. */
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/language';
import type { LabelKey } from '../../config/labels/en';

const STAGES: readonly (readonly [LabelKey, LabelKey])[] = [
  ['howListenTitle', 'howListen'],
  ['howCheckTitle', 'howCheck'],
  ['howActTitle', 'howAct'],
];

export function HowItWorks({ count }: Readonly<{ count: number | undefined }>): ReactElement {
  const { t } = useLanguage();
  return (
    <section className="how" aria-labelledby="how-title">
      <h2 id="how-title">{t('howTitle')}</h2>
      <ol className="how-list">
        {STAGES.map(([title, body]) => (
          <li key={title}>
            <h3>{t(title)}</h3>
            <p>{t(body)}</p>
          </li>
        ))}
      </ol>
      {count !== undefined && count > 0 && (
        <p className="how-count">{t('statsToday', { n: count })}</p>
      )}
    </section>
  );
}
