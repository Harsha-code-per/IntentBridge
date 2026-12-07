/**
 * What comes back: a sample plan for a stroke, in the reader's language, beside a short promise.
 * With motion allowed, the card rises and its steps write themselves as it scrolls into view.
 */
import type { ReactElement } from 'react';
import type { LabelKey } from '../../config/labels/en';
import { useLanguage } from '../../hooks/language';

const STEPS: readonly LabelKey[] = ['previewStepOne', 'previewStepTwo', 'previewStepThree'];
const CALLS = [
  ['108', 'Ambulance'],
  ['112', 'Emergency'],
] as const;

export function PlanPreview(): ReactElement {
  const { t } = useLanguage();
  return (
    <section className="plan-section" aria-labelledby="plan-title">
      <div className="plan-copy">
        <h2 id="plan-title">{t('previewTitle')}</h2>
        <p>{t('previewLead')}</p>
      </div>
      <article className="plan-preview" aria-label={t('previewLabel')}>
        <p className="preview-badges">
          <span className="badge badge-critical">{t('severityCritical')}</span>
          <span className="badge badge-checked">{t('sourceAi')}</span>
        </p>
        <p className="preview-headline">{t('previewHeadline')}</p>
        <div className="preview-calls">
          {CALLS.map(([number, name]) => (
            <p key={number} className={`preview-call call-${number}`}>
              <span className="preview-number">{number}</span> <span lang="en">{name}</span>
            </p>
          ))}
          <p className="preview-call preview-clock">
            <span className="preview-number">3:49:58</span> <span>{t('previewWindow')}</span>
          </p>
        </div>
        <ol className="preview-steps">
          {STEPS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ol>
      </article>
    </section>
  );
}
