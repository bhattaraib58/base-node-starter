import { randomUUID } from 'node:crypto';
import pinoHttp from 'pino-http';

import logger, { requestContext } from '../utils/logger.js';

const httpLogger = pinoHttp({
  logger,
  genReqId(_req, res) {
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);

    return id;
  },
  customLogLevel(_req, res, err) {
    if (err || res.err || res.statusCode >= 500) {
      return 'error';
    }

    return res.statusCode >= 400 ? 'warn' : 'info';
  },
  serializers: {
    req({ id, method, url }) {
      return { id, method, path: url.split('?')[0] };
    },
    res({ statusCode }) {
      return { statusCode };
    }
  }
});

/**
 * Share the HTTP request ID with downstream asynchronous work.
 *
 * @param {Object} req
 * @param {Object} res
 * @param {Function} next
 */
export default function requestLogger(req, res, next) {
  httpLogger(req, res);
  requestContext.run({ requestId: req.id }, next);
}
