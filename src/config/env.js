import 'dotenv/config';
import { URL } from 'node:url';
import Joi from 'joi';

const schema = Joi.object({
  CORS_ORIGINS: Joi.string()
    .trim()
    .empty('')
    .custom((value, helpers) => {
      const origins = value.split(',').map((item) => item.trim());
      for (const origin of origins) {
        if (!/^https?:\/\//i.test(origin) || !URL.canParse(origin) || new URL(origin).origin !== origin) {
          return helpers.error('any.invalid');
        }
      }

      return origins;
    })
    .default([]),
  DOCS_ENABLED: Joi.boolean(),
  HOST: Joi.string().hostname().default('0.0.0.0'),
  JSON_BODY_LIMIT_BYTES: Joi.number().integer().positive().default(102400),
  PORT: Joi.number().port().default(8080),
  RATE_LIMIT_MAX: Joi.number().integer().positive().default(100),
  RATE_LIMIT_WINDOW_MS: Joi.number().integer().min(1).max(2147483647).default(60000),
  SHUTDOWN_TIMEOUT_MS: Joi.number().integer().min(1).max(2147483647).default(10000),
  NODE_ENV: Joi.string().lowercase().valid('development', 'test', 'staging', 'production').default('development'),
  LOG_LEVEL: Joi.string()
    .lowercase()
    .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
    .default('info'),
  APP_BASE_PATH: Joi.string()
    .pattern(/^\/(?:[\w.-]+\/)*[\w.-]*$/)
    .default('/')
});

const {
  HOST,
  APP_HOST,
  PORT,
  APP_PORT,
  NODE_ENV,
  LOG_LEVEL,
  APP_BASE_PATH,
  SHUTDOWN_TIMEOUT_MS,
  DOCS_ENABLED,
  CORS_ORIGINS,
  JSON_BODY_LIMIT_BYTES,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS
} = process.env;
const { value, error } = schema.validate(
  {
    HOST: HOST ?? APP_HOST,
    PORT: PORT ?? APP_PORT,
    NODE_ENV,
    LOG_LEVEL,
    APP_BASE_PATH,
    SHUTDOWN_TIMEOUT_MS,
    DOCS_ENABLED,
    CORS_ORIGINS,
    JSON_BODY_LIMIT_BYTES,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  },
  { abortEarly: false }
);

if (error) {
  const fields = error.details.map((detail) => detail.path.join('.'));
  throw new Error(`Invalid environment settings: ${fields.join(', ')}`);
}

export default value;
