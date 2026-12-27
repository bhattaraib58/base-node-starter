import config from './index.js';

/**
 * Describe a JSON response with a request ID and documented payload.
 *
 * @param {string} description Response summary.
 * @param {Object} schema OpenAPI schema.
 * @param {Object} example Example payload.
 * @param {Object} [headers] Additional response headers.
 * @returns {Object} OpenAPI response.
 */
function json(description, schema, example, headers = {}) {
  return {
    description,
    headers: { ...headers, 'X-Request-Id': { schema: { type: 'string', format: 'uuid' } } },
    content: { 'application/json': { schema, example } }
  };
}

/**
 * Build an object schema whose listed fields are required.
 *
 * @param {Object} properties Field schemas.
 * @returns {Object} OpenAPI schema.
 */
function object(properties) {
  return { type: 'object', properties, required: Object.keys(properties) };
}

const { name, version } = config.app;
const string = { type: 'string' };
const status = object({ data: object({ status: string }) });
const error = object({ error: object({ code: { type: 'integer' }, message: string }) });
const limited = json(
  'Too many requests',
  error,
  { error: { code: 429, message: 'Too Many Requests' } },
  {
    'Retry-After': { description: 'Seconds until retry', schema: { type: 'integer' } }
  }
);

export default {
  openapi: '3.1.0',
  info: { title: name, version },
  servers: [{ url: config.baseAPI.replace(/\/$/, '') || '/' }],
  paths: {
    '/': {
      get: {
        summary: 'Get application information',
        responses: {
          200: json('Application metadata', object({ data: object({ name: string, version: string }) }), {
            data: { name, version }
          }),
          429: limited
        }
      }
    },
    '/test': {
      get: {
        summary: 'Fetch the sample collection',
        responses: {
          200: json(
            'Sample records',
            object({ data: { type: 'array', items: {} }, meta: object({ source: string }) }),
            { data: [], meta: { source: 'Test' } }
          ),
          429: limited
        }
      }
    },
    '/health': {
      get: {
        summary: 'Check liveness',
        responses: { 200: json('Process is responding', status, { data: { status: 'ok' } }) }
      }
    },
    '/ready': {
      get: {
        summary: 'Check readiness',
        responses: {
          200: json('Ready for traffic', status, { data: { status: 'ready' } }),
          503: json('Shutting down', error, { error: { code: 503, message: 'Service Unavailable' } })
        }
      }
    }
  }
};
