import { createServer } from 'node:http';
import { setImmediate, setTimeout } from 'node:timers';

import app from './app.js';
import config from './config/index.js';
import logger from './utils/logger.js';

const server = createServer((req, res) => {
  res.once('finish', () => {
    if (app.locals.shuttingDown) {
      // A connection active at server.close() may now be idle.
      setImmediate(() => server.closeIdleConnections());
    }
  });

  app(req, res);
});

/**
 * Stop accepting connections and give active requests time to finish.
 *
 * @param {string} signal Termination signal received by the process.
 */
function shutdown(signal) {
  if (app.locals.shuttingDown) {
    return;
  }

  app.locals.shuttingDown = true;
  logger.info({ signal }, 'Shutting down HTTP server');

  setTimeout(() => {
    logger.fatal('Shutdown timed out');
    process.exit(1);
  }, config.app.shutdownTimeoutMs).unref();

  server.close(() => {
    logger.info('HTTP server closed');
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Preserve Node's fatal exit for uncaught exceptions and unhandled rejections.
process.on('uncaughtExceptionMonitor', (err, origin) => {
  logger.fatal({ err, origin }, 'Unhandled process error');
});

server.on('error', (err) => {
  logger.fatal({ err }, 'HTTP server error');
  process.exitCode = 1;
  if (server.listening) {
    shutdown('server error');
  }
});

server.listen(config.app.port, config.app.host, () => {
  const { address, family, port } = server.address();
  const host = family === 'IPv6' ? `[${address}]` : address;
  logger.info(`Listening on http://${host}:${port}`);
});
