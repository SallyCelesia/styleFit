import { Router } from 'express';
import {
  customerDecision, getAllDesignRequests, getMyDesignRequests, respondAsDesigner,
  sendAdditionalRequest, streamForAdmin, streamForCustomer, submitDesignRequest,
} from '../controllers/designRequestController.js';
import requireAuth from '../middleware/requireAuth.js';
import requireRole from '../middleware/requireRole.js';


const router = Router();

// Customer routes: each one checks the customer token, and the service checks request ownership.
router.post('/', requireAuth, requireRole('customer'), submitDesignRequest);
router.get('/mine', requireAuth, requireRole('customer'), getMyDesignRequests);
router.get('/stream', requireAuth, requireRole('customer'), streamForCustomer);
router.post('/:requestId/additional', requireAuth, requireRole('customer'), sendAdditionalRequest);
router.post('/:requestId/decision', requireAuth, requireRole('customer'), customerDecision);

export default router;

// Admin routes live under /api/admin so they use the same admin token as the rest of the admin area.
export const adminDesignRequestRoutes = Router();
adminDesignRequestRoutes.get('/design-requests', requireAuth, requireRole('admin'), getAllDesignRequests);
adminDesignRequestRoutes.get('/design-requests/stream', requireAuth, requireRole('admin'), streamForAdmin);
adminDesignRequestRoutes.post('/design-requests/:requestId/respond', requireAuth, requireRole('admin'), respondAsDesigner);
