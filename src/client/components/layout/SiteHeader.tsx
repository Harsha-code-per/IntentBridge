/** Skip link, brand, and the language switch that re-labels the interface and the answer. */
import type { ReactElement } from 'react';
import { LANGUAGE_NAMES, LANGUAGE_ORDER } from '../../config/labels';
import { useLanguage } from '../../hooks/language';
import type { Route } from '../../hooks/useRoute';
import { RouteLink } from './RouteLink';

export function SiteHeader({ go }: Readonly<{ go: (route: Route) => void }>): ReactElement {
  const { language, setLanguage, t } = useLanguage();
  return (
    <header className="site-header">
      <a className="skip-link" href="#main">
        {t('skip')}
      </a>
      <RouteLink to="landing" go={go} className="brand" aria-label={t('navHome')}>
        <span className="brand-mark" aria-hidden="true" />
        {t('appName')}
      </RouteLink>
      <div className="language-switch" role="group" aria-label={t('languageLegend')}>
        {LANGUAGE_ORDER.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={code === language}
            onClick={() => {
              setLanguage(code);
            }}
          >
            {LANGUAGE_NAMES[code]}
          </button>
        ))}
      </div>
    </header>
  );
}
