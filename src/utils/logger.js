import { AsyncLocalStorage } from 'node:async_hooks';
import pino from 'pino';

import config from '../config/index.js';

export const requestContext = new AsyncLocalStorage();

const pretty = config.environment.isDevelopment && process.stdout.isTTY;

const sensitiveFields = [
  'password',
  'token',
  'accessToken',
  'refreshToken',
  'access_token',
  'refresh_token',
  'secret',
  'clientSecret',
  'client_secret',
  'apiKey',
  'api_key',
  'authorization',
  'Authorization',
  'cookie',
  'Cookie',
  '["set-cookie"]',
  '["x-api-key"]'
];
const redact = ['req.body', 'req.headers', 'res.headers', 'err.body'];
for (const field of sensitiveFields) {
  redact.push(field, `*.${field}`, `*.*.${field}`);
}

const logger = pino({
  level: config.log.level,
  mixin() {
    const context = requestContext.getStore();

    return context ? { requestId: context.requestId } : {};
  },
  transport: pretty ? { target: 'pino-pretty' } : undefined,
  redact
});

export default logger;
