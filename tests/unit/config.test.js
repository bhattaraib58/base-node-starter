import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it.each(['development', 'test', 'staging', 'production'])('uses the expected empty CORS policy in %s', async (mode) => {
  vi.stubEnv('NODE_ENV', mode);
  vi.stubEnv('CORS_ORIGINS', '');
  const { default: config } = await import('../../src/config/index.js');

  expect(config.cors.origin).toEqual(['development', 'test'].includes(mode) ? '*' : []);
});

it('reports all invalid configuration keys without echoing their values', async () => {
  vi.stubEnv('PORT', '99999');
  vi.stubEnv('CORS_ORIGINS', 'https://example.com/private');
  vi.stubEnv('RATE_LIMIT_MAX', '0');
  vi.stubEnv('JSON_BODY_LIMIT_BYTES', '-1');
  vi.stubEnv('SHUTDOWN_TIMEOUT_MS', '0');

  const error = await import('../../src/config/index.js').catch((err) => err);
  expect(error).toBeInstanceOf(Error);
  expect(error.message).toMatch(/^Invalid environment settings: /);
  expect(error.message.slice('Invalid environment settings: '.length).split(', ').sort()).toEqual([
    'CORS_ORIGINS',
    'JSON_BODY_LIMIT_BYTES',
    'PORT',
    'RATE_LIMIT_MAX',
    'SHUTDOWN_TIMEOUT_MS'
  ]);
});
