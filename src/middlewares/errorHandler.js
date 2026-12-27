import { STATUS_CODES } from 'node:http';
import Joi from 'joi';

import AppError from '../utils/baseError.js';

/**
 * Handle unmatched paths after all routers.
 *
 * @param {Object} _req
 * @param {Object} _res
 * @param {Function} next
 */
export function notFound(_req, _res, next) {
  next(new AppError(404));
}

/**
 * Format errors without exposing internal messages or request bodies.
 *
 * @param {Error} err
 * @param {Object} _req
 * @param {Object} res
 * @param {Function} next
 * @returns {void}
 */
export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (Joi.isError(err)) {
    const details = err.details.map(({ path, message }) => ({ param: path.join('.'), message }));

    res.status(400).json({ error: { code: 400, message: STATUS_CODES[400], details } });

    return;
  }

  const status = err?.status;
  const code = Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500;
  if (code >= 500) {
    res.err = err;
  }

  const message = err instanceof AppError && code < 500 ? err.message : (STATUS_CODES[code] ?? 'Request failed');

  res.status(code).json({ error: { code, message } });
}
