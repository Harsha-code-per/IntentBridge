/** A CPR beat to push along to: tone plus pulse at 110 a minute, counting the 30 pushes of a cycle. */
import { useState, type ReactElement } from 'react';
import { useLanguage } from '../../hooks/language';
import { useCprBeat } from '../../hooks/useCprBeat';

export function CprCoach(): ReactElement {
  const { t } = useLanguage();
  const [running, setRunning] = useState(false);
  const count = useCprBeat(running);
  return (
    <section className="cpr" aria-labelledby="cpr-title">
      <h3 id="cpr-title">{t('cprTitle')}</h3>
      <div className={running ? 'cpr-pulse is-running' : 'cpr-pulse'} aria-hidden="true">
        <span>{running ? count : 30}</span>
      </div>
      <p className="visually-hidden" aria-live="off">
        {running ? t('cprCount', { n: count }) : ''}
      </p>
      <button
        type="button"
        className="button button-call"
        aria-pressed={running}
        onClick={() => {
          setRunning((on) => !on);
        }}
      >
        {running ? t('cprStop') : t('cprStart')}
      </button>
      <p className="hint">{t('cprHint')}</p>
    </section>
  );
}
