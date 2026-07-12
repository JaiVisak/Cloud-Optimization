import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const CloudMetric = sequelize.define('CloudMetric', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  resource_id: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  cpu_utilization: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  memory_utilization: {
    type: DataTypes.FLOAT,
    allowNull: true, // NULL means monitoring not enabled
  },
  disk_utilization: {
    type: DataTypes.FLOAT,
    allowNull: true, // NULL means monitoring not enabled
  },
  network_in: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  network_out: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  disk_read: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  disk_write: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  status_check: {
    type: DataTypes.STRING,
    defaultValue: 'OK',
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
}, {
  tableName: 'cloud_metrics',
  timestamps: false,
  indexes: [
    {
      fields: ['resource_id'],
    }
  ]
});

export default CloudMetric;
