import express from 'express';
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.put('/:itemId', validateObjectId('itemId'), updateCartItem);
router.delete('/:itemId', validateObjectId('itemId'), removeCartItem);
router.delete('/', clearCart);

export default router;
