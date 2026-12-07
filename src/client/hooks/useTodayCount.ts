/** Today's anonymous "situations bridged" count for the landing page; undefined until it loads. */
import { useEffect, useState } from 'react';
import { getTodayCount } from '../lib/stats';

/** The count, or undefined while loading or when stats are unavailable. */
export function useTodayCount(load: typeof getTodayCount = getTodayCount): number | undefined {
  const [count, setCount] = useState<number>();
  useEffect(() => {
    let live = true;
    load()
      .then((total) => {
        if (live) setCount(total);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [load]);
  return count;
}
