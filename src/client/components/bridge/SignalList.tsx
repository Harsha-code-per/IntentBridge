/** Checks run for this situation: forwarded claims and live weather, each with its source. */
import type { ReactElement } from 'react';
import type { Signal } from '../../../shared/schemas/plan';
import { useLanguage } from '../../hooks/language';

export function SignalList({
  signals,
}: Readonly<{ signals: readonly Signal[] }>): ReactElement | null {
  const { t } = useLanguage();
  if (signals.length === 0) return null;
  return (
    <section className="signals" aria-labelledby="signals-title">
      <h3 id="signals-title">{t('signalsTitle')}</h3>
      <ul>
        {signals.map((signal) => (
          <li key={`${signal.kind}-${signal.title}`} className={`signal signal-${signal.status}`}>
            <p className="signal-title">{signal.title}</p>
            <p>{signal.detail}</p>
            <a href={signal.source.url} target="_blank" rel="noopener noreferrer">
              {t('source', { name: signal.source.name })}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
