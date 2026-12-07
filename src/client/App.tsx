/** The app shell: language state, the two pages, header and footer. */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactElement } from 'react';
import type { Language } from '../shared/schemas/context';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { translator } from './config/labels';
import { LanguageContext } from './hooks/language';
import { useRoute } from './hooks/useRoute';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { LandingPage } from './pages/LandingPage';

/** The bridge (form, schemas, result) is its own chunk: the landing page never downloads it. */
const BridgePage = lazy(async () => ({ default: (await import('./pages/BridgePage')).BridgePage }));

export function App(): ReactElement {
  const { route, go } = useRoute();
  const [language, setLanguage] = useState<Language>('en');
  const value = useMemo(() => ({ language, setLanguage, t: translator(language) }), [language]);
  useSmoothScroll();
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  useEffect(() => {
    document.body.dataset.route = route;
  }, [route]);
  return (
    <LanguageContext value={value}>
      <SiteHeader go={go} />
      {route === 'bridge' ? (
        <Suspense fallback={<main id="main" className="bridge" aria-busy="true" />}>
          <BridgePage />
        </Suspense>
      ) : (
        <LandingPage go={go} />
      )}
      <SiteFooter />
    </LanguageContext>
  );
}
