import { randomBytes } from 'node:crypto';
import { Scalar } from '@scalar/express-api-reference';
import { Router } from 'express';
import helmet from 'helmet';

import config from '../config/index.js';
import openapi from '../config/openapi.js';

const router = Router();

router.get('/openapi.json', (_req, res) => {
  res.json(openapi);
});

router.get('/docs', (req, res, next) => {
  const nonce = randomBytes(16).toString('base64');
  const policy = helmet.contentSecurityPolicy({
    directives: {
      scriptSrc: ["'self'", `'nonce-${nonce}'`],
      upgradeInsecureRequests: config.environment.isDevelopment ? null : []
    }
  });
  res.set('Cache-Control', 'no-store');
  policy(req, res, (error) => {
    if (error) {
      return next(error);
    }

    Scalar({
      nonce,
      cdn: 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0',
      url: `${req.baseUrl}/openapi.json`,
      withDefaultFonts: false
    })(req, res, next);
  });
});

export default router;
