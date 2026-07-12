import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import User from './User.js';

const AwsAccount = sequelize.define('AwsAccount', {
  _id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: '_id',
    },
  },
  connectionName: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'My AWS Account',
  },
  awsAccountId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  accessKeyId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  secretAccessKey: {
    type: DataTypes.TEXT,
    allowNull: false, // Will be encrypted before saving
  },
  sessionToken: {
    type: DataTypes.TEXT,
    allowNull: true, // Will be encrypted before saving, optional for long-term keys
  },
  defaultRegion: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'us-east-1',
  },
  status: {
    type: DataTypes.ENUM('Active', 'Invalid', 'Disconnected'),
    defaultValue: 'Active',
  },
  connectedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  lastValidated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
}, {
  timestamps: true,
});

AwsAccount.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(AwsAccount, { foreignKey: 'userId', as: 'awsAccount' });

export default AwsAccount;
