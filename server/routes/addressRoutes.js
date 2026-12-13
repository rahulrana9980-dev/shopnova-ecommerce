import express from 'express';
import {
  createAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
} from '../controllers/addressController.js';
import { protect } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getAddresses);
router.post('/', createAddress);
router.put('/:id', validateObjectId('id'), updateAddress);
router.delete('/:id', validateObjectId('id'), deleteAddress);

export default router;
