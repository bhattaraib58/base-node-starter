import Joi from 'joi';

/**
 * Validate selected request sections and expose converted values on req.validated.
 * Use Joi.object(...).required() for routes that require a request body.
 *
 * @param {{body?: Object, query?: Object, params?: Object}} schemas Joi schemas by request section.
 * @returns {Function} Express middleware.
 */
export default function validate(schemas) {
  const sections = Object.keys(schemas);
  const schema = Joi.object(schemas);

  return (req, _res, next) => {
    const input = {};
    for (const section of sections) {
      input[section] = req[section];
    }

    const { error, value } = schema.validate(input, { abortEarly: false });
    if (error) {
      return next(error);
    }

    req.validated = value;
    next();
  };
}
