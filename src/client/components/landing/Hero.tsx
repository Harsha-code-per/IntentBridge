/** The first screen: what to do, two actions (open the bridge, or call 112 right now), the tag. */
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/language';
import type { Route } from '../../hooks/useRoute';
import { RouteLink } from '../layout/RouteLink';
import { Scene } from './Scene';

export function Hero({ go }: Readonly<{ go: (route: Route) => void }>): ReactElement {
  const { t } = useLanguage();
  return (
    <section className="stage" aria-labelledby="hero-title">
      <div className="stage-pin">
        <div className="hero-copy">
          <h1 id="hero-title">
            <span>{t('heroTitle')}</span>
            <span>{t('heroTitleTwo')}</span>
          </h1>
          <p className="hero-lead">{t('heroLead')}</p>
          <div className="hero-actions">
            <RouteLink to="bridge" go={go} className="button button-primary">
              {t('heroCta')}
            </RouteLink>
            <a className="button button-call" href="tel:112">
              {t('heroCall')}
            </a>
          </div>
        </div>
        <Scene label={t('heroArt')} />
      </div>
    </section>
  );
}
