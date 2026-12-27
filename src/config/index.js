import 'dotenv/config';
import metadata from '../../package.json' with { type: 'json' };

const { version, name } = metadata;

const config = {
  app: {
    name,
    version,
    port: process.env.PORT || process.env.APP_PORT || 8080,
    host: process.env.HOST || process.env.APP_HOST || '0.0.0.0'
  },
  environment: {
    nodeENV: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV && process.env.NODE_ENV.toLowerCase() === 'production' ? true : false
  },
  log: {
    level: process.env.LOG_LEVEL || 'info'
  },
  baseAPI: process.env.APP_BASE_PATH || '/'
};

export default config;
