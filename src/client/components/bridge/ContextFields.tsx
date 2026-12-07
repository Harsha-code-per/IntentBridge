/** Who is helping, where, when it started, and (opt-in) location: the context that changes the plan. */
import type { ReactElement } from 'react';
import type { UserContext } from '../../../shared/schemas/context';
import type { FieldErrors, IntakeFields } from '../../hooks/useIntakeForm';
import { useLanguage } from '../../hooks/language';
import { ChoiceGroup } from './ChoiceGroup';
import { LocationToggle } from './LocationToggle';

const HELPER_OPTIONS = [
  ['bystander', 'whoBystander'],
  ['family', 'whoFamily'],
  ['self', 'whoSelf'],
] as const;
const SETTING_OPTIONS = [
  ['home', 'whereHome'],
  ['road', 'whereRoad'],
  ['outdoors', 'whereOutdoors'],
  ['remote', 'whereRemote'],
] as const;

interface Props {
  fields: IntakeFields;
  errors: FieldErrors;
  update: (patch: Partial<IntakeFields>) => void;
}

export function ContextFields({ fields, errors, update }: Readonly<Props>): ReactElement {
  const { t } = useLanguage();
  const onsetError = errors.onset;
  return (
    <div className="context-fields">
      <ChoiceGroup<UserContext['helper']>
        name="helper"
        legend="whoLegend"
        options={HELPER_OPTIONS}
        value={fields.helper}
        onChange={(helper) => {
          update({ helper });
        }}
      />
      <ChoiceGroup<UserContext['setting']>
        name="setting"
        legend="whereLegend"
        options={SETTING_OPTIONS}
        value={fields.setting}
        onChange={(setting) => {
          update({ setting });
        }}
      />
      <div className="field field-onset">
        <label htmlFor="intake-onset">{t('onsetLabel')}</label>
        <p id="onset-hint" className="hint">
          {t('onsetHint')}
        </p>
        {onsetError && (
          <p id="onset-error" className="field-error">
            {t(onsetError)}
          </p>
        )}
        <input
          id="intake-onset"
          inputMode="numeric"
          autoComplete="off"
          value={fields.onset}
          aria-invalid={onsetError ? true : undefined}
          aria-describedby={onsetError ? 'onset-hint onset-error' : 'onset-hint'}
          onChange={(event) => {
            update({ onset: event.target.value });
          }}
        />
      </div>
      <LocationToggle
        location={fields.location}
        onChange={(location) => {
          update({ location });
        }}
      />
    </div>
  );
}
