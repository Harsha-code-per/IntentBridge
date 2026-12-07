/**
 * Two pages need no router library: the path is read once and changed with the History API.
 * Links stay real <a href> elements, so middle-click, copy-link and no-JS crawlers still work.
 */
import { useCallback, useEffect, useState } from 'react';

/** The pages the app serves. */
export type Route = 'landing' | 'bridge';

const PATHS: Readonly<Record<Route, string>> = { landing: '/', bridge: '/app' };

/** The route for a path; anything unknown shows the landing page. */
export function routeOf(path: string): Route {
  return path.startsWith(PATHS.bridge) ? 'bridge' : 'landing';
}

/** The path for a route. */
export function pathOf(route: Route): string {
  return PATHS[route];
}

/** The current route, and `go(route)` to move without a reload. */
export function useRoute(): { route: Route; go: (route: Route) => void } {
  const [route, setRoute] = useState<Route>(() => routeOf(window.location.pathname));
  useEffect(() => {
    const onPop = () => {
      setRoute(routeOf(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
    };
  }, []);
  const go = useCallback((next: Route) => {
    window.history.pushState(null, '', PATHS[next]);
    setRoute(next);
    window.scrollTo({ top: 0 });
  }, []);
  return { route, go };
}
