import request from 'supertest';
import { expect, it } from 'vitest';

import metadata from '../../package.json' with { type: 'json' };
import app from '../../src/app.js';

it('returns package metadata at the API root', async () => {
  const { name, version } = metadata;
  await request(app).get('/').expect(200, { data: { name, version } });
});

it('keeps collection data separate from metadata', async () => {
  await request(app)
    .get('/test')
    .expect(200, { data: [], meta: { source: 'Test' } });
});

it('returns the same 404 for unknown paths and unsupported methods', async () => {
  const body = { error: { code: 404, message: 'Not Found' } };
  await request(app).get('/missing').expect(404, body);
  const response = await request(app).post('/test').expect(404, body);
  expect(response.headers).not.toHaveProperty('allow');
});

it('returns a generic error for malformed JSON', async () => {
  await request(app)
    .post('/test')
    .type('json')
    .send('{"private":')
    .expect(400, { error: { code: 400, message: 'Bad Request' } });
});
