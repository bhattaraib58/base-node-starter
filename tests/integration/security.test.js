import request from 'supertest';
import { expect, it, vi } from 'vitest';

vi.stubEnv('APP_BASE_PATH', '/api/v1');
vi.stubEnv('CORS_ORIGINS', 'https://app.example.com, http://localhost:5173');
vi.stubEnv('JSON_BODY_LIMIT_BYTES', '32');
vi.stubEnv('RATE_LIMIT_MAX', '2');
vi.stubEnv('RATE_LIMIT_WINDOW_MS', '60000');

const { default: app } = await import('../../src/app.js');
const api = request(app);

it('sets security headers and grants CORS only for matching origins', async () => {
  const response = await api
    .get('/api/v1/health')
    .set('Origin', 'https://app.example.com')
    .expect('Access-Control-Allow-Origin', 'https://app.example.com')
    .expect('X-Content-Type-Options', 'nosniff')
    .expect(200);
  expect(response.headers).not.toHaveProperty('x-powered-by');
  const other = await api.get('/api/v1/health').set('Origin', 'https://app.example.com.invalid').expect(200);
  expect(other.headers).not.toHaveProperty('access-control-allow-origin');
});

it('enforces the JSON byte limit before routing', async () => {
  await api
    .post('/outside')
    .send({ x: 'a'.repeat(24) })
    .expect(404);
  await api
    .post('/outside')
    .send({ x: 'a'.repeat(25) })
    .expect(413, { error: { code: 413, message: 'Payload Too Large' } });
});

it('shares a quota across API routes and exempts preflights and probes', async () => {
  await api
    .options('/api/v1/test')
    .set('Origin', 'http://localhost:5173')
    .set('Access-Control-Request-Method', 'GET')
    .expect('Access-Control-Allow-Origin', 'http://localhost:5173')
    .expect(204);
  await api.get('/api/v1/').expect(200);
  await api.get('/api/v1/test').expect(200);
  await api
    .get('/api/v1/test')
    .expect('Retry-After', /^\d+$/)
    .expect(429, { error: { code: 429, message: 'Too Many Requests' } });
  await api.get('/api/v1/health').expect(200);
  await api.head('/api/v1/ready').expect(200);
});
