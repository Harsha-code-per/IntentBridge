/**
 * Smooth, eased page scrolling (Lenis) for the landing page's scroll story. It keeps native
 * scrolling underneath, so keyboard, find-in-page and anchors still work, and it is off entirely
 * for people who ask for reduced motion.
 */
import Lenis from 'lenis';
import { useEffect } from 'react';

export function useSmoothScroll(): void {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => {
      lenis.destroy();
    };
  }, []);
}
