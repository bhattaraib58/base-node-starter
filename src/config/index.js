import env from './env.js';
import metadata from '../../package.json' with { type: 'json' };

const { version, name } = metadata;

const config = {
  app: {
    name,
    version,
    port: env.PORT,
    host: env.HOST,
    shutdownTimeoutMs: env.SHUTDOWN_TIMEOUT_MS
  },
  environment: {
    nodeENV: env.NODE_ENV,
    isProduction: env.NODE_ENV === 'production'
  },
  log: {
    level: env.LOG_LEVEL
  },
  baseAPI: env.APP_BASE_PATH
};

export default config;
