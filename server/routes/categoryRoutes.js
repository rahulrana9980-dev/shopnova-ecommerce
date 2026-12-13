import express from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryByIdentifier,
  updateCategory,
} from '../controllers/categoryController.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getCategories);
router.get('/:identifier', getCategoryByIdentifier);

router.post('/', protect, authorize('admin'), createCategory);
router.put('/:id', protect, authorize('admin'), validateObjectId('id'), updateCategory);
router.delete('/:id', protect, authorize('admin'), validateObjectId('id'), deleteCategory);

export default router;
