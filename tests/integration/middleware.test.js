import { setImmediate } from 'node:timers/promises';
import express from 'express';
import Joi from 'joi';
import request from 'supertest';
import { expect, it } from 'vitest';

import { errorHandler } from '../../src/middlewares/errorHandler.js';
import requestLogger from '../../src/middlewares/requestLogger.js';
import validate from '../../src/middlewares/validate.js';
import AppError from '../../src/utils/baseError.js';
import { requestContext } from '../../src/utils/logger.js';

const app = express();
app.use(requestLogger);
app.get('/context', async (_req, res) => {
  await setImmediate();

  res.json(requestContext.getStore());
});
app.get('/conflict', () => {
  throw new AppError(409, 'Already exists');
});
app.get('/failure', async () => {
  throw new Error('private details');
});
app.get('/search', validate({ query: Joi.object({ page: Joi.number().positive() }) }), (req, res) => {
  res.json(req.validated);
});
app.use(errorHandler);

it('isolates request IDs across concurrent async handlers', async () => {
  const responses = await Promise.all([request(app).get('/context'), request(app).get('/context')]);
  for (const response of responses) {
    expect(response.body.requestId).toBeTruthy();
    expect(response.body.requestId).toBe(response.headers['x-request-id']);
  }
  expect(responses[0].body.requestId).not.toBe(responses[1].body.requestId);
  expect(requestContext.getStore()).toBeUndefined();
});

it('preserves public application errors', async () => {
  await request(app)
    .get('/conflict')
    .expect(409, { error: { code: 409, message: 'Already exists' } });
});

it('hides unexpected async error details', async () => {
  await request(app)
    .get('/failure')
    .expect(500, { error: { code: 500, message: 'Internal Server Error' } });
});

it('passes converted query values to the handler and formats validation errors', async () => {
  await request(app)
    .get('/search?page=2')
    .expect(200, { query: { page: 2 } });
  const { body } = await request(app).get('/search?page=-1').expect(400);
  expect(body.error).toMatchObject({ code: 400, details: [{ param: 'query.page', message: expect.any(String) }] });
});
