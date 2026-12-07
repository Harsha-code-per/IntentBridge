/** The plan as one card: the top band and badge carry the severity; sections follow the order of action. */
import type { ReactElement } from 'react';
import type { BridgeRequest } from '../../../shared/schemas/intake';
import type { BridgeResponse } from '../../../shared/schemas/plan';
import { useLanguage } from '../../hooks/language';
import { hospitalsLink } from '../../lib/handoff-text';
import { ContactList } from './ContactList';
import { CprCoach } from './CprCoach';
import { EvidenceView } from './EvidenceView';
import { HandoffCard } from './HandoffCard';
import { SignalList } from './SignalList';
import { StepList } from './StepList';
import { TagHeader } from './TagHeader';
import { TimeWindow } from './TimeWindow';

interface Props {
  result: BridgeResponse;
  request: BridgeRequest;
  onReset: () => void;
}

export function ResultTag({ result, request, onReset }: Readonly<Props>): ReactElement {
  const { t } = useLanguage();
  return (
    <article className={`result-tag severity-${result.severity}`} aria-label={t('resultLabel')}>
      <div className="result-strip" aria-hidden="true" />
      <TagHeader result={result} />
      <ContactList contacts={result.contacts} />
      {result.cpr && <CprCoach />}
      {result.window && <TimeWindow window={result.window} />}
      <StepList steps={result.steps} lang={result.language} />
      <SignalList signals={result.signals} />
      <EvidenceView evidence={result.evidence} text={request.text} />
      <HandoffCard result={result} />
      <div className="result-actions">
        <a
          className="button button-quiet"
          href={hospitalsLink(request.context.location)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('hospitals')}
        </a>
        <button type="button" className="button button-quiet" onClick={onReset}>
          {t('startAgain')}
        </button>
      </div>
    </article>
  );
}
