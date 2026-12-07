/** Today's anonymous count for the landing page. No schema library here: the landing stays light. */
import { REQUEST_TIMEOUT_MS } from '../config/ui';

/** Today's total, or undefined when stats are unavailable. */
export async function getTodayCount(fetchFn: typeof fetch = fetch): Promise<number | undefined> {
  const response = await fetchFn('/api/stats', { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) return undefined;
  const body = (await response.json()) as { total?: unknown };
  return typeof body.total === 'number' ? body.total : undefined;
}
