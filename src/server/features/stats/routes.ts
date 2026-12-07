/** GET /api/stats: today's anonymous counts for the landing page. */
import { Hono } from 'hono';
import type { StatsRepository } from './types';

/** Routes for the stats feature. */
export function statsRoutes(stats: StatsRepository): Hono {
  const routes = new Hono();
  routes.get('/stats', async (c) => {
    c.header('cache-control', 'public, max-age=60');
    return c.json(await stats.today());
  });
  return routes;
}
