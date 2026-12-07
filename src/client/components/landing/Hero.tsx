/**
 * The first screen. Left: the promise and two actions (open the bridge, or call 112 now). Right:
 * the red stage where a tangled lifeline pulls straight into a heartbeat as you scroll.
 */
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/language';
import { useLifeline } from '../../hooks/useLifeline';
import type { Route } from '../../hooks/useRoute';
import { RouteLink } from '../layout/RouteLink';
import { LifelineStage } from './LifelineStage';

export function Hero({ go }: Readonly<{ go: (route: Route) => void }>): ReactElement {
  const { t } = useLanguage();
  const { section, stage, canvas, live } = useLifeline();
  return (
    <section ref={section} className="lifeline" aria-labelledby="hero-title">
      <div className="lifeline-pin">
        <div className="hero-copy">
          <h1 id="hero-title">
            <span>{t('heroTitle')}</span> <span>{t('heroTitleTwo')}</span>
          </h1>
          <p className="hero-lead">{t('heroLead')}</p>
          <div className="hero-actions">
            <RouteLink to="bridge" go={go} className="button button-primary">
              {t('heroCta')}
            </RouteLink>
            <a className="button button-outline" href="tel:112">
              {t('heroCall')}
            </a>
          </div>
        </div>
        <div className="hero-visual">
          <LifelineStage label={t('heroArt')} live={live} stage={stage} canvas={canvas} />
        </div>
      </div>
    </section>
  );
}
