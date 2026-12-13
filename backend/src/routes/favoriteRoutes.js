import { Router } from 'express';
import { listFavorites, addFavorite, removeFavorite } from '../controllers/favoriteController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authMiddleware);
router.get('/', listFavorites);
router.post('/', addFavorite);
router.delete('/:catId', removeFavorite);

export default router;
