import request from 'supertest';
import { it } from 'vitest';

import app from '../../src/app.js';

it('GET /health returns a successful JSON health check', async () => {
  await request(app)
    .get('/health')
    .expect('Content-Type', /json/)
    .expect(200, { data: { status: 'ok' } });
});

it('reports readiness until shutdown while liveness remains healthy', async () => {
  await request(app)
    .get('/ready')
    .expect('Cache-Control', 'no-store')
    .expect(200, { data: { status: 'ready' } });
  app.locals.shuttingDown = true;
  try {
    await request(app)
      .get('/ready')
      .expect(503, { error: { code: 503, message: 'Service Unavailable' } });
    await request(app).get('/health').expect('Cache-Control', 'no-store').expect(200);
  } finally {
    app.locals.shuttingDown = false;
  }
});
