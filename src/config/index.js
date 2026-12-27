import env from './env.js';
import metadata from '../../package.json' with { type: 'json' };

const { version, name } = metadata;
const allowAnyOrigin = env.CORS_ORIGINS.length === 0 && ['development', 'test'].includes(env.NODE_ENV);

const config = {
  app: {
    name,
    version,
    port: env.PORT,
    jsonBodyLimitBytes: env.JSON_BODY_LIMIT_BYTES,
    host: env.HOST,
    shutdownTimeoutMs: env.SHUTDOWN_TIMEOUT_MS
  },
  environment: {
    nodeENV: env.NODE_ENV,
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production'
  },
  log: {
    level: env.LOG_LEVEL
  },
  cors: { origin: allowAnyOrigin ? '*' : env.CORS_ORIGINS },
  rateLimit: { limit: env.RATE_LIMIT_MAX, windowMs: env.RATE_LIMIT_WINDOW_MS },
  docsEnabled: env.DOCS_ENABLED ?? env.NODE_ENV === 'development',
  baseAPI: env.APP_BASE_PATH
};

export default config;
