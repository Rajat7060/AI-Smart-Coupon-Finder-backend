import { Router } from 'express';
import { search, trending, categories } from '../controllers/couponController';
import { searchLimiter } from '../middleware/rateLimiter';

const router = Router();

router.get('/search', searchLimiter, search);
router.get('/trending', trending);
router.get('/categories', categories);

export default router;
