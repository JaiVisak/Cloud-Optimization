import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Alert = sequelize.define('Alert', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  resourceId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  metricType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  threshold: {
    type: DataTypes.DOUBLE,
    allowNull: false,
  },
  currentValue: {
    type: DataTypes.DOUBLE,
    allowNull: false,
  },
  severity: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'Active',
  }
}, {
  tableName: 'alerts',
  timestamps: true,
});

export default Alert;
