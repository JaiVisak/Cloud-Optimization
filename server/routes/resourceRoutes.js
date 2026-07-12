import express from 'express';
import { getResources, getResourceDetails, createResource, updateResource, deleteResource } from '../controllers/ResourceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getResources)
  .post(protect, authorize('Admin', 'Cloud Engineer'), createResource);

router.route('/:id')
  .get(protect, getResourceDetails)
  .put(protect, authorize('Admin', 'Cloud Engineer'), updateResource)
  .delete(protect, authorize('Admin'), deleteResource);

export default router;
