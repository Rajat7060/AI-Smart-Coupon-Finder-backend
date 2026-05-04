import { Router } from 'express';
import { saveCoupon, getSaved, deleteSaved } from '../controllers/savedController';
import { verifyToken } from '../middleware/authMiddleware';

const router = Router();

router.use(verifyToken);

router.post('/', saveCoupon);
router.get('/', getSaved);
router.delete('/:id', deleteSaved);

export default router;
