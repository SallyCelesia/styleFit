import { Router } from 'express';
import { getDress, listDresses } from '../controllers/dressController.js';

const router = Router();
router.get('/', listDresses);
router.get('/:dressId', getDress);
export default router;