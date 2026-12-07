/**
 * Builds the HTTP app from injected dependencies: security headers and compression on everything;
 * same-origin, rate-limit and body-limit on the API; feature routes; the central error handler;
 * and, in production, the built client with immutable caching for hashed assets.
 * Tests build it with fakes (tests/server/app.test.ts); main.ts builds it with real services.
 */
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import type { Logger } from './lib/logger';
import { bodyLimit } from './middleware/body-limit';
import { errorHandler, notFound } from './middleware/error-handler';
import { rateLimit } from './middleware/rate-limit';
import { sameOrigin } from './middleware/same-origin';
import { securityHeaders } from './middleware/security-headers';
import { bridgeRoutes } from './features/bridge/routes';
import type { Bridge } from './features/bridge/service';
import { healthRoutes, type AiStatus } from './features/health/routes';
import { statsRoutes } from './features/stats/routes';
import type { StatsRepository } from './features/stats/types';

/** Everything the app needs. `clientRoot` is set only when serving the built client. */
export interface AppDeps {
  bridge: Bridge;
  stats: StatsRepository;
  logger: Logger;
  aiStatus: AiStatus;
  allowedOrigins: readonly string[];
  clientRoot?: string;
}

const IMMUTABLE = 'public, max-age=31536000, immutable';

function mountClient(app: Hono, root: string): void {
  app.use('/assets/*', async (c, next) => {
    await next();
    c.header('cache-control', IMMUTABLE);
  });
  app.use('*', serveStatic({ root }));
  app.get('*', serveStatic({ root, path: 'index.html' }));
}

/** Creates the Hono app. */
export function createApp(deps: AppDeps): Hono {
  const app = new Hono();
  app.use('*', securityHeaders(), compress());

  const api = new Hono();
  api.use('*', sameOrigin(deps.allowedOrigins));
  api.use('/bridge', rateLimit(), bodyLimit());
  api.route('/', bridgeRoutes(deps.bridge));
  api.route('/', statsRoutes(deps.stats));
  api.route('/', healthRoutes(deps.aiStatus));
  api.all('*', notFound);
  app.route('/api', api);

  if (deps.clientRoot) mountClient(app, deps.clientRoot);
  app.onError(errorHandler(deps.logger));
  return app;
}
