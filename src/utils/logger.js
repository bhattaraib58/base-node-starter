import pino from 'pino';

import config from '../config/index.js';

const pretty = config.environment.nodeENV === 'development' && process.stdout.isTTY;

const logger = pino({
  level: config.log.level,
  transport: pretty ? { target: 'pino-pretty' } : undefined,
  redact: ['password', 'token', 'authorization', 'cookie', '*.password', '*.token', '*.authorization', '*.cookie']
});

export default logger;
