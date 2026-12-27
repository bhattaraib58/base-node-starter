import { Router } from 'express';
import * as testController from '../controllers/test.controller.js';

const router = Router();

router.get('/', testController.fetchAll);

export default router;
