import { Router } from 'express';
import { getCollection, listCollections } from '../controllers/collectionController.js';

const router = Router();
router.get('/', listCollections);
router.get('/:collectionId', getCollection);
export default router;