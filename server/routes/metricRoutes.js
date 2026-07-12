import express from 'express';
import { getResourceMetrics, getAggregateMetrics } from '../controllers/MetricController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/aggregate', protect, getAggregateMetrics);
router.get('/:resourceId', protect, getResourceMetrics);

export default router;
