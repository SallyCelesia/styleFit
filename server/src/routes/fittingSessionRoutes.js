import { Router } from 'express';
import { createSession } from '../controllers/fittingSessionController.js';

const router = Router();

// Customers can create a fitting session. Reading or changing saved sessions is admin-only.
router.post('/', createSession);

export default router;