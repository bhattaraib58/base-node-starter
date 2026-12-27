import Joi from 'joi';
import { expect, it, vi } from 'vitest';

import validate from '../../src/middlewares/validate.js';

const middleware = validate({
  params: Joi.object({ id: Joi.number().integer().positive().required() }),
  query: Joi.object({ active: Joi.boolean().default(false) }),
  body: Joi.object({ name: Joi.string().trim().required() }).required()
});

it('converts inputs and applies defaults without modifying the original request data', () => {
  const req = { params: { id: '7' }, query: {}, body: { name: ' Ada ' } };
  const next = vi.fn();
  middleware(req, {}, next);

  expect(next).toHaveBeenCalledExactlyOnceWith();
  expect(req.validated).toEqual({ params: { id: 7 }, query: { active: false }, body: { name: 'Ada' } });
  expect(req.params.id).toBe('7');
  expect(req.query).toEqual({});
  expect(req.body.name).toBe(' Ada ');
});

it('reports invalid fields across all sections without exposing partial results', () => {
  const req = { params: { id: '-1' }, query: { active: 'invalid' }, body: { name: ' ', extra: true } };
  const next = vi.fn();
  middleware(req, {}, next);

  expect(next).toHaveBeenCalledOnce();
  const [error] = next.mock.calls[0];
  expect(Joi.isError(error)).toBe(true);
  expect(error.details.map(({ path }) => path.join('.')).sort()).toEqual([
    'body.extra',
    'body.name',
    'params.id',
    'query.active'
  ]);
  expect(req).not.toHaveProperty('validated');
});

it('strips unknown nested fields only from the validated result when enabled', () => {
  const schemas = {
    body: Joi.object({
      user: Joi.object({ active: Joi.boolean().required(), count: Joi.number().required() }).required()
    }).required()
  };
  const req = { body: { user: { active: false, count: '0', extra: true } } };
  const next = vi.fn();
  validate(schemas, { stripUnknown: true })(req, {}, next);

  expect(next).toHaveBeenCalledExactlyOnceWith();
  expect(req.validated.body.user).toEqual({ active: false, count: 0 });
  expect(req.body.user).toEqual({ active: false, count: '0', extra: true });
});

it('can stop at the first error without changing the default for other routes', () => {
  const schemas = { query: Joi.object({ page: Joi.number().required(), limit: Joi.number().required() }) };
  const first = vi.fn();
  const all = vi.fn();
  validate(schemas, { abortEarly: true })({ query: {} }, {}, first);
  validate(schemas)({ query: {} }, {}, all);

  expect(first).toHaveBeenCalledOnce();
  expect(first.mock.calls[0][0].details).toHaveLength(1);
  expect(all.mock.calls[0][0].details).toHaveLength(2);
});
