/**
 * Counts the engine's time window down in real time from the moment the plan arrived. The engine
 * decides the minutes; this only lets the clock run.
 */
import { useEffect, useState } from 'react';
import { MINUTE_MS, SECOND_MS } from '../config/ui';

/** Seconds left of `remainingMinutes`, ticking once a second; null when the onset is unknown. */
export function useCountdown(
  remainingMinutes: number | null,
  now: () => number = Date.now,
): number | null {
  const [startedAt] = useState(now);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (remainingMinutes === null || remainingMinutes <= 0) return undefined;
    const timer = window.setInterval(() => {
      setTick((n) => n + 1);
    }, SECOND_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [remainingMinutes]);
  if (remainingMinutes === null) return null;
  const elapsed = tick === 0 ? 0 : now() - startedAt;
  return Math.max(0, Math.round((remainingMinutes * MINUTE_MS - elapsed) / SECOND_MS));
}
