import { Router } from 'express';
import { listCustomerNotifications } from '../controllers/notificationController.js';
import requireAuth from '../middleware/requireAuth.js';
import requireRole from '../middleware/requireRole.js';

const router = Router();
router.get('/', requireAuth, requireRole('customer'), listCustomerNotifications);
export default router;
