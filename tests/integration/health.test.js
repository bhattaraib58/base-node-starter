import request from 'supertest';
import { it } from 'vitest';

import app from '../../src/app.js';

it('GET /health returns a successful JSON health check', async () => {
  await request(app)
    .get('/health')
    .expect('Content-Type', /json/)
    .expect(200, { data: { status: 'ok' } });
});
