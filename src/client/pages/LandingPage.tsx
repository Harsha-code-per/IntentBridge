/** The landing page: the hero tag, how it decides, and today's anonymous count. */
import type { ReactElement } from 'react';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import type { Route } from '../hooks/useRoute';
import { useTodayCount } from '../hooks/useTodayCount';

export function LandingPage({ go }: Readonly<{ go: (route: Route) => void }>): ReactElement {
  const count = useTodayCount();
  return (
    <main id="main" className="landing">
      <Hero go={go} />
      <HowItWorks count={count} />
    </main>
  );
}
