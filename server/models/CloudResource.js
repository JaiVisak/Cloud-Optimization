import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const CloudResource = sequelize.define('CloudResource', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  resource_id: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  resource_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resource_type: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  instance_type: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  region: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  availability_zone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  launch_time: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  public_ip: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  private_ip: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
}, {
  tableName: 'cloud_resources',
  timestamps: false,
});

export default CloudResource;
