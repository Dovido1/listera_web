import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
  getShop,
  publishProduct,
  updateStock,
  deleteListing,
} from '../controllers/etsyController.js';

const router = express.Router();

// Toutes les routes sont protégées par JWT
router.get('/shop', authMiddleware, getShop);
router.post('/publish', authMiddleware, publishProduct);
router.put('/stock', authMiddleware, updateStock);
router.delete('/listing/:listingId', authMiddleware, deleteListing);

export default router;