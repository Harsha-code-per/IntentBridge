/** A real link that changes page without a reload (modified clicks keep their browser meaning). */
import type { AnchorHTMLAttributes, MouseEvent, ReactElement } from 'react';
import { pathOf, type Route } from '../../hooks/useRoute';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { to: Route; go: (route: Route) => void };

export function RouteLink({ to, go, children, ...rest }: Readonly<Props>): ReactElement {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    go(to);
  };
  return (
    <a href={pathOf(to)} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}
