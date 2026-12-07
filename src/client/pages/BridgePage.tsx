/**
 * The bridge: intake on the left, the result tag on the right (stacked on phones). Examples fill
 * the form and run at once, so the first plan is one tap away.
 */
import type { ReactElement } from 'react';
import type { Example } from '../../shared/config/examples';
import { ExampleList } from '../components/bridge/ExampleList';
import { IntakeForm } from '../components/bridge/IntakeForm';
import { ResultTag } from '../components/bridge/ResultTag';
import type { LabelKey } from '../config/labels/en';
import { useLanguage } from '../hooks/language';
import { useBridge } from '../hooks/useBridge';
import { EMPTY_FIELDS, fromExample, toRequest, useIntakeForm } from '../hooks/useIntakeForm';

const FAILURE_LABEL: Readonly<Record<string, LabelKey>> = {
  busy: 'errorBusy',
  invalid: 'errorEmpty',
  network: 'errorNetwork',
};

export function BridgePage(): ReactElement {
  const { language, t } = useLanguage();
  const form = useIntakeForm();
  const { state, submit, reset } = useBridge();
  const busy = state.status === 'loading';
  const pick = (example: Example) => {
    const fields = fromExample(example);
    form.load(fields);
    void submit(toRequest(fields, example.context.language ?? language));
  };
  const startAgain = () => {
    reset();
    form.load(EMPTY_FIELDS);
    document.getElementById('intake-text')?.focus();
  };
  return (
    <main id="main" className="bridge" aria-busy={busy}>
      <div className="bridge-intake">
        <IntakeForm form={form} busy={busy} onSubmit={(request) => void submit(request)} />
        {state.status !== 'idle' && <ExampleList onPick={pick} disabled={busy} />}
      </div>
      <div className="bridge-result">
        {state.status === 'error' && (
          <p className="request-error" role="alert">
            {t(FAILURE_LABEL[state.reason] ?? 'errorNetwork')} <a href="tel:112">112</a>
          </p>
        )}
        {state.status === 'loading' && (
          <div className="result-placeholder is-loading" aria-hidden="true" />
        )}
        {state.status === 'done' && (
          <ResultTag result={state.result} request={state.request} onReset={startAgain} />
        )}
        {state.status === 'idle' && (
          <div className="result-placeholder is-idle">
            <ExampleList onPick={pick} disabled={busy} />
          </div>
        )}
      </div>
    </main>
  );
}
