import { Router } from 'express';
import { createOutfitComponent, getOutfitComponents, removeOutfitComponent, updateOutfitComponent } from '../controllers/outfitComponentController.js';
import requireAuth from '../middleware/requireAuth.js';
import requireRole from '../middleware/requireRole.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
router.get('/', getOutfitComponents);
router.post('/', createOutfitComponent);
router.patch('/:componentId', updateOutfitComponent);
router.delete('/:componentId', removeOutfitComponent);
export default router;
