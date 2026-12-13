import express from 'express';
import {
  createProduct,
  deleteProduct,
  getProductByIdentifier,
  getProducts,
  updateProduct,
} from '../controllers/productController.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getProducts);
router.get('/:identifier', optionalAuth, getProductByIdentifier);

router.post('/', protect, authorize('admin'), createProduct);
router.put('/:id', protect, authorize('admin'), validateObjectId('id'), updateProduct);
router.delete('/:id', protect, authorize('admin'), validateObjectId('id'), deleteProduct);

export default router;
