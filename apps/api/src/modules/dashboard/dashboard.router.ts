import { Router } from 'express';
import { authGuard } from '../../middleware/auth.js';
import { getStats } from './dashboard.controller.js';

const router = Router();
router.use(authGuard);

router.get('/stats', getStats);

export default router;
