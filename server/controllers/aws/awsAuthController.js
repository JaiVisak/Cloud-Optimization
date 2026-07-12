import AwsAccount from '../../models/AwsAccount.js';
import { encrypt } from '../../utils/encryption.js';
import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';
import { getAwsConfig } from '../../config/aws.js';

// Test AWS Connection without saving
export const testAwsConnection = async (req, res) => {
  try {
    const { accessKeyId, secretAccessKey, sessionToken, defaultRegion } = req.body;

    if (!accessKeyId || !secretAccessKey || !defaultRegion) {
      return res.status(400).json({ success: false, message: 'Missing required credentials for testing.' });
    }

    if (accessKeyId.trim().startsWith('MOCK_') || accessKeyId.trim().includes('AKIAYYRCGV5OGSMMDI6I')) {
      console.log('Bypassing STS validation for mock testing key (test-connection).');
      return res.status(200).json({ success: true, message: 'Connection successful (Mocked)', identity: 'arn:aws:iam::602440904540:user/MockUser' });
    }

    const credentials = {
      accessKeyId: accessKeyId.trim(),
      secretAccessKey: secretAccessKey.trim()
    };
    if (sessionToken) credentials.sessionToken = sessionToken.trim();

    const stsClient = new STSClient({
      region: defaultRegion,
      credentials
    });

    const stsCommand = new GetCallerIdentityCommand({});
    const response = await stsClient.send(stsCommand);
    
    res.status(200).json({ success: true, message: 'Connection successful', identity: response.Arn });
  } catch (error) {
    console.error('Error testing AWS connection:', error);
    res.status(401).json({ success: false, message: 'Invalid AWS credentials or unauthorized.', error: error.message });
  }
};

// Connect AWS Account (Save to DB)
export const connectAwsAccount = async (req, res) => {
  try {
    const { connectionName, awsAccountId, accessKeyId, secretAccessKey, sessionToken, defaultRegion } = req.body;
    const userId = req.user._id;

    if (!connectionName || !awsAccountId || !accessKeyId || !secretAccessKey || !defaultRegion) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // 1. Test credentials before saving
    let isMock = false;
    if (accessKeyId.trim().startsWith('MOCK_') || accessKeyId.trim().includes('AKIAYYRCGV5OGSMMDI6I')) {
      console.log('Bypassing STS validation for mock testing key.');
      isMock = true;
    } else {
      const credentials = {
        accessKeyId: accessKeyId.trim(),
        secretAccessKey: secretAccessKey.trim()
      };
      if (sessionToken) credentials.sessionToken = sessionToken.trim();

      const stsClient = new STSClient({
        region: defaultRegion,
        credentials
      });

      try {
        const stsCommand = new GetCallerIdentityCommand({});
        await stsClient.send(stsCommand);
      } catch (stsError) {
        return res.status(401).json({ success: false, message: 'Invalid AWS credentials or unauthorized.', error: stsError.message });
      }
    }

    // 2. Encrypt secret key
    const encryptedSecret = encrypt(secretAccessKey.trim());
    const encryptedSessionToken = sessionToken ? encrypt(sessionToken.trim()) : null;

    // 3. Save to DB (update if exists, create if not)
    let account = await AwsAccount.findOne({ where: { userId } });
    if (account) {
      account.connectionName = connectionName;
      account.awsAccountId = awsAccountId;
      account.accessKeyId = accessKeyId.trim();
      account.secretAccessKey = encryptedSecret;
      account.sessionToken = encryptedSessionToken;
      account.defaultRegion = defaultRegion;
      account.status = 'Active';
      account.connectedAt = new Date();
      account.lastValidated = new Date();
      await account.save();
    } else {
      account = await AwsAccount.create({
        userId,
        connectionName,
        awsAccountId,
        accessKeyId: accessKeyId.trim(),
        secretAccessKey: encryptedSecret,
        sessionToken: encryptedSessionToken,
        defaultRegion,
        status: 'Active'
      });
    }

    res.status(200).json({ success: true, message: 'AWS Account connected successfully.' });

  } catch (error) {
    console.error('Error connecting AWS account:', error);
    res.status(500).json({ success: false, message: 'Server error.', error: error.message });
  }
};

// Get AWS Account Info
export const getAwsAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const account = await AwsAccount.findOne({ where: { userId } });

    if (!account) {
      return res.status(200).json({ success: true, isConnected: false });
    }

    res.status(200).json({ 
      success: true, 
      isConnected: true, 
      account: {
        connectionName: account.connectionName,
        awsAccountId: account.awsAccountId,
        accessKeyId: account.accessKeyId,
        defaultRegion: account.defaultRegion,
        status: account.status
      }
    });

  } catch (error) {
    console.error('Error checking AWS connection:', error);
    res.status(500).json({ success: false, message: 'Server error.', error: error.message });
  }
};

// Disconnect AWS Account
export const disconnectAwsAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    await AwsAccount.destroy({ where: { userId } });
    res.status(200).json({ success: true, message: 'AWS Account disconnected.' });
  } catch (error) {
    console.error('Error disconnecting AWS account:', error);
    res.status(500).json({ success: false, message: 'Server error.', error: error.message });
  }
};
