/** The landing page: the lifeline hero, a sample plan, how it decides, and today's count. */
import type { ReactElement } from 'react';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import { PlanPreview } from '../components/landing/PlanPreview';
import type { Route } from '../hooks/useRoute';
import { useTodayCount } from '../hooks/useTodayCount';

export function LandingPage({ go }: Readonly<{ go: (route: Route) => void }>): ReactElement {
  const count = useTodayCount();
  return (
    <main id="main" className="landing">
      <Hero go={go} />
      <PlanPreview />
      <HowItWorks count={count} />
    </main>
  );
}
