/** One-tap examples: they fill the form with real, messy, multilingual input and run it. */
import type { ReactElement } from 'react';
import { EXAMPLES, type Example } from '../../../shared/config/examples';
import { useLanguage } from '../../hooks/language';

export function ExampleList({
  onPick,
  disabled,
}: Readonly<{
  onPick: (example: Example) => void;
  disabled: boolean;
}>): ReactElement {
  const { t } = useLanguage();
  return (
    <section className="examples" aria-labelledby="examples-title">
      <h2 id="examples-title">{t('examplesTitle')}</h2>
      <ul>
        {EXAMPLES.map((example) => (
          <li key={example.id}>
            <button
              type="button"
              className="example"
              disabled={disabled}
              onClick={() => {
                onPick(example);
              }}
            >
              <span className="example-label">{example.label}</span>
              <span className="example-text" lang={example.lang}>
                {example.text}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
