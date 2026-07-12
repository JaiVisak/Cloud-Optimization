import express from 'express';
import { testAwsConnection, connectAwsAccount, getAwsAccount, disconnectAwsAccount } from '../../controllers/aws/awsAuthController.js';
import { protect } from '../../middleware/auth.js';

const router = express.Router();

router.post('/test-connection', protect, testAwsConnection);
router.post('/connect', protect, connectAwsAccount);
router.get('/account', protect, getAwsAccount);
router.delete('/disconnect', protect, disconnectAwsAccount);

export default router;
