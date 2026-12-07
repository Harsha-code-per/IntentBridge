/** The ordered steps, each with its reason and the guideline it comes from. */
import type { ReactElement } from 'react';
import type { Step } from '../../../shared/schemas/plan';
import { useLanguage } from '../../hooks/language';

export function StepList({
  steps,
  lang,
}: Readonly<{ steps: readonly Step[]; lang: string }>): ReactElement {
  const { t } = useLanguage();
  return (
    <section className="steps" aria-labelledby="steps-title">
      <h3 id="steps-title">{t('stepsTitle')}</h3>
      <ol lang={lang}>
        {steps.map((step) => (
          <li key={step.id} className={`step step-${step.kind}`}>
            <p className="step-text">{step.text}</p>
            <details>
              <summary>{t('why')}</summary>
              <p>{step.why}</p>
              <p>
                <a href={step.source.url} target="_blank" rel="noopener noreferrer">
                  {t('source', { name: step.source.name })}
                </a>
              </p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
