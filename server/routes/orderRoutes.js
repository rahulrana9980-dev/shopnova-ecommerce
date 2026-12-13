import express from 'express';
import {
  cancelMyOrder,
  createOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/:id', validateObjectId('id'), getOrderById);
router.patch('/:id/cancel', validateObjectId('id'), cancelMyOrder);

export default router;
