import { Router } from 'express';
import { deleteSession, getFittingSession, listFittingSessions, updateSession } from '../controllers/fittingSessionController.js';
import { getAdminOverview } from '../controllers/adminController.js';
import { loginAdmin } from '../controllers/customerAuthController.js';
import requireAuth from '../middleware/requireAuth.js';
import requireRole from '../middleware/requireRole.js';

const router = Router();

// Admin sign-in uses the shared account store and token format.
router.post('/login', loginAdmin);

// Every route below this line needs a signed-in account with the admin role.
// requireAuth checks who you are; requireRole checks what you may do.
router.use(requireAuth, requireRole('admin'));
router.get('/overview', getAdminOverview);
router.get('/fitting-sessions', listFittingSessions);
router.get('/fitting-sessions/:sessionId', getFittingSession);
router.patch('/fitting-sessions/:sessionId', updateSession);
router.delete('/fitting-sessions/:sessionId', deleteSession);

export default router;