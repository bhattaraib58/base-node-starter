import request from 'supertest';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it('serves Scalar with a fresh CSP nonce and the configured API prefix in development', async () => {
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('DOCS_ENABLED', undefined);
  vi.stubEnv('APP_BASE_PATH', '/api/v1/');
  const { default: app } = await import('../../src/app.js');
  const api = request(app);
  const page = await api.get('/api/v1/docs').expect(200).expect('Content-Type', /html/);
  const nonce = page.text.match(/nonce="([^"]+)"/)[1];
  expect(page.headers['content-security-policy']).toContain(`'nonce-${nonce}'`);
  expect(page.text).toContain('/api/v1/openapi.json');
  const second = await api.get('/api/v1/docs').expect(200);
  expect(second.text).not.toContain(nonce);
  const { body } = await api.get('/api/v1/openapi.json').expect(200);
  expect(body.servers).toEqual([{ url: '/api/v1' }]);
  await api.get('/docs').expect(404);
});

it('keeps docs private by default in production', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('DOCS_ENABLED', undefined);
  const { default: app } = await import('../../src/app.js');
  await request(app).get('/docs').expect(404);
  await request(app).get('/openapi.json').expect(404);
});

it('matches the documented success examples to the live routes when explicitly enabled', async () => {
  vi.stubEnv('DOCS_ENABLED', 'true');
  const { default: app } = await import('../../src/app.js');
  const { body } = await request(app).get('/openapi.json').expect(200);
  expect(body.openapi).toBe('3.1.0');
  expect(Object.keys(body.paths).sort()).toEqual(['/', '/health', '/ready', '/test']);
  for (const [path, operations] of Object.entries(body.paths)) {
    const example = operations.get.responses[200].content['application/json'].example;
    await request(app).get(path).expect(200, example);
  }
});
