import express from 'express';
import {
  deleteReview,
  getProductReviews,
  upsertReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.get('/product/:productId', validateObjectId('productId'), getProductReviews);
router.post('/product/:productId', protect, validateObjectId('productId'), upsertReview);
router.delete('/:id', protect, validateObjectId('id'), deleteReview);

export default router;
