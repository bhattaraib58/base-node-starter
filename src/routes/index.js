import { Router } from 'express';

import config from '../config/index.js';
import testRoutes from './test.routes.js';

const router = Router();

router.get('/', (_req, res) => {
  const { name, version } = config.app;

  res.json({ data: { name, version } });
});

router.use('/test', testRoutes);

export default router;
