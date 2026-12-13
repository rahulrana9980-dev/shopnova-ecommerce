import express from 'express';
import {
  getAdminStats,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', validateObjectId('id'), updateOrderStatus);

export default router;
