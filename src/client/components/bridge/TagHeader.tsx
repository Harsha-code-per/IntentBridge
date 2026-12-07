/** The top of the result tag: severity in words and colour, the headline (focused on arrival), urgency. */
import { useEffect, useRef, type ReactElement } from 'react';
import type { BridgeResponse, Severity } from '../../../shared/schemas/plan';
import type { LabelKey } from '../../config/labels/en';
import { URGENCY_METER } from '../../config/ui';
import { useLanguage } from '../../hooks/language';

const SEVERITY_LABEL: Readonly<Record<Severity, LabelKey>> = {
  critical: 'severityCritical',
  urgent: 'severityUrgent',
  advice: 'severityAdvice',
};

export function TagHeader({ result }: Readonly<{ result: BridgeResponse }>): ReactElement {
  const { t } = useLanguage();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, [result]);
  return (
    <header className="tag-head">
      <p className="tag-severity">{t(SEVERITY_LABEL[result.severity])}</p>
      <h2 ref={heading} tabIndex={-1} lang={result.language}>
        {result.headline}
      </h2>
      <label className="urgency">
        <span>{t('urgency')}</span>
        <meter
          min={0}
          max={100}
          low={URGENCY_METER.low}
          high={URGENCY_METER.high}
          optimum={0}
          value={result.score}
        >
          {result.score}/100
        </meter>
        <span aria-hidden="true">{result.score}</span>
      </label>
      <p className="tag-provenance">
        {result.sources.intake === 'ai' ? t('sourceAi') : t('sourceRules')}
        {result.sources.wording === 'ai' ? `. ${t('wordingAi')}.` : ''}
      </p>
    </header>
  );
}
