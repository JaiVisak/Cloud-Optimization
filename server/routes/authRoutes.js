import express from 'express';
import { getProfile, updateProfile } from '../controllers/AuthController.js';
import { awsLogin } from '../controllers/awsAuthController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// New AWS Login Route
router.post('/aws-login', awsLogin);

// Keep profile routes intact
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;
