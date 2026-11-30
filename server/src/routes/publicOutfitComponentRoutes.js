import { Router } from 'express';
import { getOutfitComponents } from '../controllers/outfitComponentController.js';

const router = Router();
router.get('/', getOutfitComponents);
export default router;
