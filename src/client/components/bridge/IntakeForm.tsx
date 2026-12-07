/** The intake: words, voice, photo, context. Submits a validated request or shows linked errors. */
import { useState, type SubmitEvent, type ReactElement } from 'react';
import { INPUT_LIMITS } from '../../../shared/config/input-limits';
import type { BridgeRequest } from '../../../shared/schemas/intake';
import { toRequest, type IntakeForm as IntakeFormState } from '../../hooks/useIntakeForm';
import { useLanguage } from '../../hooks/language';
import { AttachmentControls } from './AttachmentControls';
import { ContextFields } from './ContextFields';
import { ErrorSummary } from './ErrorSummary';

interface Props {
  form: IntakeFormState;
  busy: boolean;
  onSubmit: (request: BridgeRequest) => void;
}

export function IntakeForm({ form, busy, onSubmit }: Readonly<Props>): ReactElement {
  const { language, t } = useLanguage();
  const [attempt, setAttempt] = useState(0);
  const { fields, errors, update } = form;
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Object.keys(form.check()).length > 0) {
      setAttempt((n) => n + 1);
      return;
    }
    onSubmit(toRequest(fields, language));
  };
  return (
    <form className="intake" noValidate onSubmit={submit} aria-labelledby="intake-title">
      <h1 id="intake-title">{t('formTitle')}</h1>
      <ErrorSummary errors={errors} attempt={attempt} />
      <div className="field">
        <label htmlFor="intake-text">{t('textLabel')}</label>
        <p id="text-hint" className="hint">
          {t('textHint')}
        </p>
        {errors.text && (
          <p id="text-error" className="field-error">
            {t(errors.text)}
          </p>
        )}
        <textarea
          id="intake-text"
          rows={5}
          maxLength={INPUT_LIMITS.maxTextChars}
          value={fields.text}
          aria-invalid={errors.text ? true : undefined}
          aria-describedby={errors.text ? 'text-hint text-error' : 'text-hint'}
          onChange={(event) => {
            update({ text: event.target.value });
          }}
        />
      </div>
      <AttachmentControls
        attachments={fields.attachments}
        onChange={(attachments) => {
          update({ attachments });
        }}
      />
      <ContextFields fields={fields} errors={errors} update={update} />
      <button
        type="submit"
        className="button button-primary button-wide"
        disabled={busy}
        aria-describedby="submit-status"
      >
        {busy ? t('submitting') : t('submit')}
      </button>
      <p id="submit-status" className="visually-hidden" aria-live="polite">
        {busy ? t('submitting') : ''}
      </p>
    </form>
  );
}
