import express from 'express';
import { getRecommendations, triggerOptimization, updateRecommendation, getForecast } from '../controllers/AIController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/recommendations', protect, getRecommendations);
router.post('/optimize', protect, authorize('Admin', 'Cloud Engineer'), triggerOptimization);
router.put('/recommendations/:id', protect, authorize('Admin', 'Cloud Engineer'), updateRecommendation);
router.post('/forecast', protect, getForecast);

export default router;
