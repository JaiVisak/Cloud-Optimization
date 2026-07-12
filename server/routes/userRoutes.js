import express from 'express';
import { getUsers, createUser, updateUser, deleteUser, getActivityLogs } from '../controllers/UserController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/activity-logs', protect, getActivityLogs);

router.route('/')
  .get(protect, authorize('Admin'), getUsers)
  .post(protect, authorize('Admin'), createUser);

router.route('/:id')
  .put(protect, authorize('Admin'), updateUser)
  .delete(protect, authorize('Admin'), deleteUser);

export default router;
