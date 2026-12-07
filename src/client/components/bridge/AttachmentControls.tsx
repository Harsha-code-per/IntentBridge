/** Voice note and photo/PDF inputs, and the list of what was added (each removable). */
import { useCallback, useState, type ChangeEvent, type ReactElement } from 'react';
import { ACCEPTED_MIME, INPUT_LIMITS } from '../../../shared/config/input-limits';
import type { NamedAttachment } from '../../hooks/useIntakeForm';
import { useLanguage } from '../../hooks/language';
import { useRecorder } from '../../hooks/useRecorder';
import { toAttachment } from '../../lib/media';
import { AttachmentList } from './AttachmentList';

const ACCEPT = [...ACCEPTED_MIME.image, ...ACCEPTED_MIME.document].join(',');

interface Props {
  attachments: NamedAttachment[];
  onChange: (attachments: NamedAttachment[]) => void;
}

export function AttachmentControls({ attachments, onChange }: Readonly<Props>): ReactElement {
  const { t } = useLanguage();
  const [tooBig, setTooBig] = useState(false);
  const full = attachments.length >= INPUT_LIMITS.maxAttachments;
  const add = useCallback(
    async (blob: Blob, name: string) => {
      const attachment = await toAttachment(blob);
      setTooBig(!attachment);
      if (attachment) onChange([...attachments, { id: crypto.randomUUID(), name, attachment }]);
    },
    [attachments, onChange],
  );
  const recorder = useRecorder(
    useCallback((audio: Blob) => void add(audio, t('voiceNote')), [add, t]),
  );
  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void add(file, file.name);
  };
  const recording = recorder.status === 'recording';
  const toggleRecording = () => {
    if (recording) recorder.stop();
    else void recorder.start();
  };
  let problem = '';
  if (recorder.status === 'blocked') problem = t('micBlocked');
  else if (tooBig) problem = t('fileTooBig');
  return (
    <div className="attachments">
      <div className="attachment-buttons">
        <button
          type="button"
          className="button button-quiet"
          aria-pressed={recording}
          disabled={full && !recording}
          onClick={toggleRecording}
        >
          <span className={recording ? 'rec-dot rec-on' : 'rec-dot'} aria-hidden="true" />
          {recording ? t('recordStop', { s: recorder.secondsLeft }) : t('recordStart')}
        </button>
        <label className={full ? 'button button-quiet is-disabled' : 'button button-quiet'}>
          <input
            type="file"
            className="visually-hidden"
            accept={ACCEPT}
            capture="environment"
            disabled={full}
            onChange={onFile}
          />
          {t('photoAdd')}
        </label>
      </div>
      <p className="field-error" aria-live="polite">
        {problem}
      </p>
      <AttachmentList attachments={attachments} onChange={onChange} />
    </div>
  );
}
