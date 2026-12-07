/**
 * Lets the pointer tilt a 3D scene: writes --px and --py (−1…1) on the element, once per frame.
 * Off for touch, coarse pointers and reduced motion, where the scene simply stays still.
 */
import { useEffect, useRef, type RefObject } from 'react';

/** Attach the returned ref to the element that should tilt. */
export function usePointerTilt<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches;
    if (!element || still) return undefined;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        element.style.setProperty('--px', (event.clientX / window.innerWidth - 0.5).toFixed(3));
        element.style.setProperty('--py', (event.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);
  return ref;
}
