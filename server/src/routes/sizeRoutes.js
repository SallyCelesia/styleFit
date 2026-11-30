import { Router } from 'express';
import { checkFit, listSizes, recommendSize } from '../controllers/sizeController.js';

const router = Router();
router.get('/', listSizes);
router.post('/recommend', recommendSize);
router.post('/fit-check', checkFit);
export default router;