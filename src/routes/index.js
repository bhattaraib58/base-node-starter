import { Router } from 'express';

import testRoutes from './test.routes.js';

import config from '../config/index.js';

/**
 * Contains all API routes for the application.
 */
const router = Router();

router.get('/', (req, res) => {
  res.status(200).json({
    name: config.app.name,
    version: config.app.version
  });
});

router.use('/test', testRoutes);

export default router;
