import express from 'express';
import { generateReport, exportReportFile } from '../controllers/ReportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', protect, generateReport);
router.get('/export', protect, exportReportFile);

export default router;
