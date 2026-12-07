/** What was added (photo, PDF, voice note), each removable by a labelled button. */
import type { ReactElement } from 'react';
import type { NamedAttachment } from '../../hooks/useIntakeForm';
import { useLanguage } from '../../hooks/language';

interface Props {
  attachments: NamedAttachment[];
  onChange: (attachments: NamedAttachment[]) => void;
}

export function AttachmentList({ attachments, onChange }: Readonly<Props>): ReactElement | null {
  const { t } = useLanguage();
  if (attachments.length === 0) return null;
  return (
    <ul className="attachment-list" aria-label={t('attachmentsLabel')}>
      {attachments.map((item) => (
        <li key={item.id}>
          <span>{item.name}</span>
          <button
            type="button"
            className="remove"
            aria-label={t('remove', { name: item.name })}
            onClick={() => {
              onChange(attachments.filter((a) => a.id !== item.id));
            }}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
