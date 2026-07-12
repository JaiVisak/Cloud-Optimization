import express from 'express';
import { getNotifications, markAsRead, markAllRead, deleteNotification } from '../controllers/NotificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getNotifications);
router.put('/mark-all-read', protect, markAllRead);
router.put('/:id', protect, markAsRead);
router.delete('/:id', protect, deleteNotification);

export default router;
