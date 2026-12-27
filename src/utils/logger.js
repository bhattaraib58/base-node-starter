import { AsyncLocalStorage } from 'node:async_hooks';
import pino from 'pino';

import config from '../config/index.js';

export const requestContext = new AsyncLocalStorage();

const pretty = config.environment.nodeENV === 'development' && process.stdout.isTTY;

const logger = pino({
  level: config.log.level,
  mixin() {
    const context = requestContext.getStore();

    return context ? { requestId: context.requestId } : {};
  },
  transport: pretty ? { target: 'pino-pretty' } : undefined,
  redact: ['password', 'token', 'authorization', 'cookie', '*.password', '*.token', '*.authorization', '*.cookie']
});

export default logger;
