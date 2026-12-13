import { Router } from 'express';
import { getPreferences } from '../controllers/preferenceController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/', getPreferences);

export default router;
