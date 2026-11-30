import { Router } from 'express';
import { getSession, loginCustomer, registerCustomer } from '../controllers/customerAuthController.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();
router.post('/register', registerCustomer);
router.post('/login', loginCustomer);
// Any signed-in account, customer or admin, can ask who it is.
router.get('/session', requireAuth, getSession);
export default router;
