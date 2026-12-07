/**
 * Everything the intake form holds, its validation, and the request it builds. Kept out of the
 * component so the rules (what counts as empty, what a valid onset is) are tested on their own.
 */
import { useCallback, useState } from 'react';
import type { Example } from '../../shared/config/examples';
import type { Attachment, BridgeRequest } from '../../shared/schemas/intake';
import type { Language, UserContext } from '../../shared/schemas/context';
import { INPUT_LIMITS } from '../../shared/config/input-limits';
import type { LabelKey } from '../config/labels/en';

/** An attachment with the name shown in the list. */
export interface NamedAttachment {
  id: string;
  name: string;
  attachment: Attachment;
}

/** The editable fields. */
export interface IntakeFields {
  text: string;
  attachments: NamedAttachment[];
  helper: UserContext['helper'];
  setting: UserContext['setting'];
  onset: string;
  location: UserContext['location'];
}

/** A field id with the message to show for it. */
export type FieldErrors = Partial<Record<'text' | 'onset', LabelKey>>;

export const EMPTY_FIELDS: IntakeFields = {
  text: '',
  attachments: [],
  helper: 'bystander',
  setting: 'home',
  onset: '',
  location: undefined,
};

const WHOLE_NUMBER = /^\d+$/;

/** Problems that stop a submit; an empty object means the form is ready. */
export function validate(fields: IntakeFields): FieldErrors {
  const errors: FieldErrors = {};
  if (fields.text.trim() === '' && fields.attachments.length === 0) errors.text = 'errorEmpty';
  const onset = fields.onset.trim();
  if (onset !== '' && (!WHOLE_NUMBER.test(onset) || Number(onset) > INPUT_LIMITS.maxOnsetMinutes))
    errors.onset = 'errorOnset';
  return errors;
}

/** The API request for valid fields. */
export function toRequest(fields: IntakeFields, language: Language): BridgeRequest {
  const onset = fields.onset.trim();
  const context: UserContext = { language, helper: fields.helper, setting: fields.setting };
  if (onset !== '') context.onsetMinutesAgo = Number(onset);
  if (fields.location) context.location = fields.location;
  return {
    text: fields.text.trim(),
    attachments: fields.attachments.map((a) => a.attachment),
    context,
  };
}

/** Fields pre-filled from an on-screen example. */
export function fromExample(example: Example): IntakeFields {
  const { helper = 'bystander', setting = 'home', onsetMinutesAgo } = example.context;
  return {
    ...EMPTY_FIELDS,
    text: example.text,
    helper,
    setting,
    onset: onsetMinutesAgo === undefined ? '' : String(onsetMinutesAgo),
  };
}

/** The form's fields and errors with the three ways to change them. */
export interface IntakeForm {
  fields: IntakeFields;
  errors: FieldErrors;
  update: (patch: Partial<IntakeFields>) => void;
  check: () => FieldErrors;
  load: (fields: IntakeFields) => void;
}

/** Form state plus `update`, `check` (returns the errors it found) and `load` for examples. */
export function useIntakeForm(): IntakeForm {
  const [fields, setFields] = useState<IntakeFields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const update = useCallback((patch: Partial<IntakeFields>) => {
    setFields((current) => ({ ...current, ...patch }));
  }, []);
  const check = useCallback(() => {
    const found = validate(fields);
    setErrors(found);
    return found;
  }, [fields]);
  const load = useCallback((next: IntakeFields) => {
    setFields(next);
    setErrors({});
  }, []);
  return { fields, errors, update, check, load };
}
