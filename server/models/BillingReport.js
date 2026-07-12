import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const BillingReport = sequelize.define('BillingReport', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    unique: true
  },
  daily_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  monthly_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  forecast_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  estimated_hourly_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  ec2_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  s3_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  rds_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  lambda_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  cloudwatch_cost: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  }
}, {
  tableName: 'billing_reports',
  timestamps: false,
});

export default BillingReport;
