import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { publishProduct } from '../controllers/ebayController.js';

const router = express.Router();

router.post('/publish', authMiddleware, publishProduct);

export default router;