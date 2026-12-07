/** GET /api/health: liveness plus which AI mode is active (Cloud Run reserves /healthz). */
import { Hono } from 'hono';

/** The AI mode the server started in. */
export type AiStatus = 'live' | 'fixture' | 'off';

/** Routes for the health feature. */
export function healthRoutes(ai: AiStatus): Hono {
  const routes = new Hono();
  routes.get('/health', (c) => {
    c.header('cache-control', 'no-store');
    return c.json({ status: 'ok', ai });
  });
  return routes;
}
