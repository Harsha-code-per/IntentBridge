/** POST /api/bridge: validated request in, verified action card out. */
import { Hono } from 'hono';
import { bridgeRequestSchema } from '../../../shared/schemas/intake';
import { readJson } from '../../middleware/validate';
import type { Bridge } from './service';

/** Routes for the bridge feature. */
export function bridgeRoutes(bridge: Bridge): Hono {
  const routes = new Hono();
  routes.post('/bridge', async (c) => {
    const request = await readJson(c, bridgeRequestSchema);
    c.header('cache-control', 'no-store');
    return c.json(await bridge(request));
  });
  return routes;
}
