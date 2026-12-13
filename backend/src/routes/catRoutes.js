import { Router } from 'express';
import { listCats, getCat, registerCat, editCat, removeCat } from '../controllers/catController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/', listCats);
router.get('/:id', getCat);
router.post('/', adminMiddleware, registerCat);
router.put('/:id', adminMiddleware, editCat);
router.delete('/:id', adminMiddleware, removeCat);

export default router;
