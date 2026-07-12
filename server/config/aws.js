import { EC2Client } from '@aws-sdk/client-ec2';
import { CloudWatchClient } from '@aws-sdk/client-cloudwatch';
import { S3Client } from '@aws-sdk/client-s3';
import { CostExplorerClient } from '@aws-sdk/client-cost-explorer';
import { SupportClient } from '@aws-sdk/client-support';
import { IAMClient } from '@aws-sdk/client-iam';
import { RDSClient } from '@aws-sdk/client-rds';

import { decrypt } from '../utils/encryption.js';

export const getAwsConfig = (awsAccount) => {
  if (!awsAccount || !awsAccount.accessKeyId || !awsAccount.secretAccessKey) {
    throw new Error('AWS credentials missing.');
  }

  const secretAccessKey = decrypt(awsAccount.secretAccessKey);
  let sessionToken = undefined;
  if (awsAccount.sessionToken) {
    sessionToken = decrypt(awsAccount.sessionToken);
  }
  
  if (!secretAccessKey) {
    throw new Error('Failed to decrypt AWS secret access key.');
  }

  return {
    region: awsAccount.defaultRegion || 'us-east-1',
    credentials: {
      accessKeyId: awsAccount.accessKeyId,
      secretAccessKey: secretAccessKey,
      ...(sessionToken && { sessionToken })
    }
  };
};

export const getEC2Client = (awsAccount) => new EC2Client(getAwsConfig(awsAccount));
export const getCloudWatchClient = (awsAccount) => new CloudWatchClient(getAwsConfig(awsAccount));
export const getS3Client = (awsAccount) => new S3Client(getAwsConfig(awsAccount));
export const getCostExplorerClient = (awsAccount) => new CostExplorerClient(getAwsConfig(awsAccount));
export const getSupportClient = (awsAccount) => new SupportClient(getAwsConfig(awsAccount));
export const getIAMClient = (awsAccount) => new IAMClient(getAwsConfig(awsAccount));
export const getRDSClient = (awsAccount) => new RDSClient(getAwsConfig(awsAccount));
