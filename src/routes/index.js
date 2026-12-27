import { Router } from 'express';

import config from '../config/index.js';
import AppError from '../utils/baseError.js';
import docsRoutes from './docs.routes.js';
import testRoutes from './test.routes.js';

const router = Router();

router.get('/', (_req, res) => {
  const { name, version } = config.app;

  res.json({ data: { name, version } });
});

/**
 * Liveness probe. Returns 200 while the process can answer HTTP requests,
 * including during shutdown if the handler is still reachable.
 *
 * A supervisor may restart the process after repeated probe failures.
 * Keep external dependencies out of this check so a database outage
 * doesn't trigger restarts of otherwise healthy instances.
 */
router.get('/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');

  res.json({ data: { status: 'ok' } });
});

/**
 * Readiness probe. Returns 200 when this instance can accept traffic.
 * A load balancer can pause traffic to an unready instance until it recovers.
 *
 * Currently only shutdown affects readiness. Requests that reach this
 * handler during shutdown receive 503. Once the listener closes, new
 * connections are refused.
 *
 * Add checks here for dependencies required to serve requests. For example,
 * if the app needs a database, return 503 until it reconnects.
 */
router.get('/ready', (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (req.app.locals.shuttingDown) {
    throw new AppError(503);
  }

  res.json({ data: { status: 'ready' } });
});

if (config.docsEnabled) {
  router.use(docsRoutes);
}

router.use('/test', testRoutes);

export default router;
