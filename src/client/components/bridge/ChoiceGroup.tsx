/** A fieldset of large radio chips: one choice, a legend, keyboard arrows for free. */
import type { ReactElement } from 'react';
import type { LabelKey } from '../../config/labels/en';
import { useLanguage } from '../../hooks/language';

interface Props<V extends string> {
  name: string;
  legend: LabelKey;
  options: readonly (readonly [V, LabelKey])[];
  value: V;
  onChange: (value: V) => void;
}

export function ChoiceGroup<V extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: Readonly<Props<V>>): ReactElement {
  const { t } = useLanguage();
  return (
    <fieldset className="choices">
      <legend>{t(legend)}</legend>
      {options.map(([option, label]) => (
        <label key={option} className="chip">
          <input
            type="radio"
            name={name}
            value={option}
            checked={option === value}
            onChange={() => {
              onChange(option);
            }}
          />
          <span>{t(label)}</span>
        </label>
      ))}
    </fieldset>
  );
}
